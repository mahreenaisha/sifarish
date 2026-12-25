import crypto from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import tls from "node:tls";

export const SWIGGY_MCP_BASE = "https://mcp.swiggy.com";
export const DINEOUT_MCP_URL = `${SWIGGY_MCP_BASE}/dineout`;

let systemCaInitialized = false;

/**
 * Ensures Node's TLS stack trusts OS system root certificates alongside bundled defaults.
 * Needed on corporate/WSL networks whose proxy serves an updated root CA from the OS store.
 */
export function ensureSystemCaTrust(): void {
  if (systemCaInitialized) return;
  systemCaInitialized = true;
  try {
    const tlsAny = tls as unknown as {
      getCACertificates?: (type: "default" | "system") => string[];
      setDefaultCACertificates?: (certs: string[]) => void;
    };
    if (
      typeof tlsAny.getCACertificates === "function" &&
      typeof tlsAny.setDefaultCACertificates === "function"
    ) {
      const merged = Array.from(
        new Set([
          ...tlsAny.getCACertificates("default"),
          ...tlsAny.getCACertificates("system"),
        ])
      );
      tlsAny.setDefaultCACertificates(merged);
    }
  } catch {
    // Non-fatal: continue with default TLS trust store.
  }
}

export function formatOAuthError(err: unknown, fallback: string): string {
  if (err instanceof Error) {
    const cause = err.cause as { code?: string; message?: string } | undefined;
    if (cause?.code || cause?.message) {
      const detail = [cause.code, cause.message].filter(Boolean).join(": ");
      return `${err.message} (${detail})`;
    }
    return err.message;
  }
  return fallback;
}

ensureSystemCaTrust();

export const COOKIE_ACCESS = "swiggy_mcp_access";
export const COOKIE_REFRESH = "swiggy_mcp_refresh";
export const COOKIE_EXPIRES = "swiggy_mcp_expires_at";
export const COOKIE_PKCE = "swiggy_mcp_pkce";

const memoryClientCache = new Map<string, string>();

function getClientCachePath(): string {
  if (process.env.MCP_CLIENT_CACHE_PATH) return process.env.MCP_CLIENT_CACHE_PATH;
  // Serverless hosts (Vercel/Lambda) mount process.cwd() read-only (/var/task).
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return path.join(os.tmpdir(), "sifarish-mcp-client.json");
  }
  return path.join(process.cwd(), ".mcp-client.json");
}

interface CachedClient {
  client_id: string;
  redirect_uri: string;
}

export interface TokenPayload {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  expires_at: number;
}

export function generatePkcePair() {
  const codeVerifier = crypto.randomBytes(32).toString("base64url");
  const codeChallenge = crypto
    .createHash("sha256")
    .update(codeVerifier)
    .digest("base64url");
  const state = crypto.randomBytes(16).toString("base64url");
  return { codeVerifier, codeChallenge, state };
}

export async function getOrRegisterClientId(redirectUri: string): Promise<string> {
  ensureSystemCaTrust();

  const memHit = memoryClientCache.get(redirectUri);
  if (memHit) return memHit;

  const cachePath = getClientCachePath();
  try {
    const raw = await fs.readFile(cachePath, "utf8");
    const cached = JSON.parse(raw) as CachedClient;
    if (cached.client_id && cached.redirect_uri === redirectUri) {
      memoryClientCache.set(redirectUri, cached.client_id);
      return cached.client_id;
    }
  } catch {
    // Cache doesn't exist or isn't readable; register dynamically.
  }

  const res = await fetch(`${SWIGGY_MCP_BASE}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_name: "Sifarish Swiggy Student Prototype",
      redirect_uris: [redirectUri],
      grant_types: ["authorization_code", "refresh_token"],
      response_types: ["code"],
      token_endpoint_auth_method: "none",
      scope: "mcp:tools mcp:resources",
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Swiggy DCR failed (${res.status}): ${body}`);
  }

  const data = (await res.json()) as { client_id: string };
  if (!data.client_id) {
    throw new Error("Swiggy DCR did not return client_id");
  }

  memoryClientCache.set(redirectUri, data.client_id);

  // Best-effort disk cache: never fail OAuth on read-only serverless filesystems.
  try {
    await fs.writeFile(
      cachePath,
      JSON.stringify({ client_id: data.client_id, redirect_uri: redirectUri }, null, 2),
      "utf8"
    );
  } catch {
    // Non-fatal: in-memory cache still covers warm invocations.
  }

  return data.client_id;
}

export async function exchangeCodeForTokens(params: {
  code: string;
  codeVerifier: string;
  redirectUri: string;
  clientId?: string;
}): Promise<TokenPayload> {
  ensureSystemCaTrust();
  const res = await fetch(`${SWIGGY_MCP_BASE}/auth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      grant_type: "authorization_code",
      code: params.code,
      code_verifier: params.codeVerifier,
      redirect_uri: params.redirectUri,
      ...(params.clientId ? { client_id: params.clientId } : {}),
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Token exchange failed (${res.status}): ${body}`);
  }

  const json = (await res.json()) as {
    access_token: string;
    refresh_token?: string;
    expires_in?: number;
  };
  const expiresIn = json.expires_in ?? 432000;
  return {
    access_token: json.access_token,
    refresh_token: json.refresh_token,
    expires_in: expiresIn,
    expires_at: Math.floor(Date.now() / 1000) + expiresIn,
  };
}

export async function refreshSwiggyToken(refreshToken: string): Promise<TokenPayload> {
  ensureSystemCaTrust();
  const res = await fetch(`${SWIGGY_MCP_BASE}/auth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  });

  if (!res.ok) {
    throw new Error(`refresh_failed_${res.status}`);
  }

  const json = (await res.json()) as {
    access_token: string;
    refresh_token?: string;
    expires_in?: number;
  };
  const expiresIn = json.expires_in ?? 2592000;
  return {
    access_token: json.access_token,
    refresh_token: json.refresh_token ?? refreshToken,
    expires_in: expiresIn,
    expires_at: Math.floor(Date.now() / 1000) + expiresIn,
  };
}
