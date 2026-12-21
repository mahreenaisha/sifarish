import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import {
  DINEOUT_MCP_URL,
  ensureSystemCaTrust,
  refreshSwiggyToken,
  type TokenPayload,
} from "./oauth";
import { parseMcpToolResult, type ParsedMcpResult } from "./parse";

export class NeedsAuthError extends Error {
  constructor(message = "Swiggy MCP authentication required") {
    super(message);
    this.name = "NeedsAuthError";
  }
}

export interface SessionTokens {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: number;
}

export function isAuthError(err: unknown): boolean {
  const e = err as {
    code?: number;
    status?: number;
    message?: string;
    body?: { error?: { code?: number } };
  };
  const rpcCode = e?.body?.error?.code ?? e?.code;
  if (
    e?.status === 401 ||
    e?.status === 419 ||
    rpcCode === -32001 ||
    e?.code === 401 ||
    e?.code === 419
  ) {
    return true;
  }
  if (
    typeof e?.message === "string" &&
    (e.message.includes("401") ||
      e.message.includes("419") ||
      e.message.includes("-32001"))
  ) {
    return true;
  }
  return false;
}

async function invokeOnce(
  accessToken: string,
  toolName: string,
  args: Record<string, unknown>
): Promise<ParsedMcpResult> {
  ensureSystemCaTrust();
  const client = new Client({
    name: "sifarish-prototype",
    version: "0.1.0",
  });

  const transport = new StreamableHTTPClientTransport(new URL(DINEOUT_MCP_URL), {
    requestInit: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });

  try {
    await client.connect(transport);
    const result = await client.callTool({
      name: toolName,
      arguments: args,
    });
    return parseMcpToolResult(result as Parameters<typeof parseMcpToolResult>[0]);
  } finally {
    await transport.close().catch(() => {});
  }
}

export async function callDineoutTool(
  toolName: string,
  args: Record<string, unknown>,
  tokens: SessionTokens
): Promise<{ result: ParsedMcpResult; refreshed?: TokenPayload }> {
  let activeToken = tokens.accessToken;
  let refreshed: TokenPayload | undefined;

  const now = Math.floor(Date.now() / 1000);
  if (tokens.expiresAt && tokens.expiresAt - now <= 60 && tokens.refreshToken) {
    try {
      refreshed = await refreshSwiggyToken(tokens.refreshToken);
      activeToken = refreshed.access_token;
    } catch {
      throw new NeedsAuthError("Swiggy session expired. Please reconnect.");
    }
  }

  try {
    const result = await invokeOnce(activeToken, toolName, args);
    return { result, refreshed };
  } catch (err) {
    if (isAuthError(err) && tokens.refreshToken && !refreshed) {
      try {
        refreshed = await refreshSwiggyToken(tokens.refreshToken);
        const retryResult = await invokeOnce(refreshed.access_token, toolName, args);
        return { result: retryResult, refreshed };
      } catch {
        throw new NeedsAuthError("Swiggy session expired. Please reconnect.");
      }
    }
    if (isAuthError(err)) {
      throw new NeedsAuthError();
    }
    throw err;
  }
}
