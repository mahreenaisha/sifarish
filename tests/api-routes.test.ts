import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { NextRequest } from "next/server";
import { GET as authCallbackGet } from "@/app/api/auth/callback/route";
import { POST as authLogoutPost } from "@/app/api/auth/logout/route";
import { GET as authStatusGet } from "@/app/api/auth/status/route";
import { POST as dineoutPost } from "@/app/api/dineout/[tool]/route";
import {
  COOKIE_ACCESS,
  COOKIE_EXPIRES,
  COOKIE_PKCE,
  COOKIE_REFRESH,
} from "@/lib/mcp/oauth";

function makeRequest(
  url: string,
  init: { method?: string; body?: string; cookies?: Record<string, string> } = {}
) {
  const headers = new Headers();
  if (init.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }
  if (init.cookies) {
    const cookieHeader = Object.entries(init.cookies)
      .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
      .join("; ");
    if (cookieHeader) headers.set("cookie", cookieHeader);
  }
  return new NextRequest(url, {
    method: init.method ?? "GET",
    headers,
    body: init.body,
  });
}

describe("POST /api/dineout/[tool]", () => {
  it("rejects non-allowlisted tools with 400", async () => {
    const req = makeRequest("http://localhost:3000/api/dineout/delete_everything", {
      method: "POST",
      body: JSON.stringify({ args: {} }),
    });
    const res = await dineoutPost(req, {
      params: Promise.resolve({ tool: "delete_everything" }),
    });
    assert.equal(res.status, 400);
    const json = (await res.json()) as { ok: boolean; error: string };
    assert.equal(json.ok, false);
    assert.match(json.error, /not allowlisted/);
  });

  it("rejects invalid JSON body with 400", async () => {
    const req = makeRequest("http://localhost:3000/api/dineout/get_available_slots", {
      method: "POST",
      body: "{not-json",
    });
    const res = await dineoutPost(req, {
      params: Promise.resolve({ tool: "get_available_slots" }),
    });
    assert.equal(res.status, 400);
    const json = (await res.json()) as { ok: boolean; error: string };
    assert.equal(json.ok, false);
    assert.match(json.error, /Invalid JSON/);
  });

  it("refuses live book_table when body.live is not strictly true (403)", async () => {
    const req = makeRequest("http://localhost:3000/api/dineout/book_table", {
      method: "POST",
      body: JSON.stringify({ args: { restaurantId: "mcp-1" }, live: false }),
      cookies: { [COOKIE_ACCESS]: "tok-123" },
    });
    const res = await dineoutPost(req, {
      params: Promise.resolve({ tool: "book_table" }),
    });
    assert.equal(res.status, 403);
    const json = (await res.json()) as { ok: boolean; error: string };
    assert.equal(json.ok, false);
    assert.match(json.error, /Live booking toggle is off/);
  });

  it("returns 401 with needsAuth when access token cookie is missing", async () => {
    const req = makeRequest("http://localhost:3000/api/dineout/search_restaurants_dineout", {
      method: "POST",
      body: JSON.stringify({ args: { query: "cafe" } }),
    });
    const res = await dineoutPost(req, {
      params: Promise.resolve({ tool: "search_restaurants_dineout" }),
    });
    assert.equal(res.status, 401);
    const json = (await res.json()) as { ok: boolean; needsAuth: boolean };
    assert.equal(json.ok, false);
    assert.equal(json.needsAuth, true);
  });
});

describe("auth status & logout routes", () => {
  it("reports connected:false when no access cookie exists", async () => {
    const req = makeRequest("http://localhost:3000/api/auth/status");
    const res = await authStatusGet(req);
    const json = (await res.json()) as { connected: boolean; expiresAt: number | null };
    assert.equal(json.connected, false);
    assert.equal(json.expiresAt, null);
  });

  it("reports connected:true for an unexpired access cookie", async () => {
    const futureExp = Math.floor(Date.now() / 1000) + 3600;
    const req = makeRequest("http://localhost:3000/api/auth/status", {
      cookies: {
        [COOKIE_ACCESS]: "tok-valid",
        [COOKIE_EXPIRES]: String(futureExp),
      },
    });
    const res = await authStatusGet(req);
    const json = (await res.json()) as { connected: boolean; expiresAt: number | null };
    assert.equal(json.connected, true);
    assert.equal(json.expiresAt, futureExp);
  });

  it("reports connected:false for an expired access cookie", async () => {
    const pastExp = Math.floor(Date.now() / 1000) - 60;
    const req = makeRequest("http://localhost:3000/api/auth/status", {
      cookies: {
        [COOKIE_ACCESS]: "tok-old",
        [COOKIE_EXPIRES]: String(pastExp),
      },
    });
    const res = await authStatusGet(req);
    const json = (await res.json()) as { connected: boolean; expiresAt: number | null };
    assert.equal(json.connected, false);
    assert.equal(json.expiresAt, null);
  });

  it("clears all MCP OAuth cookies on logout", async () => {
    const res = await authLogoutPost();
    const json = (await res.json()) as { ok: boolean };
    assert.equal(json.ok, true);
    const setCookies = res.headers.getSetCookie().join(";");
    for (const name of [COOKIE_ACCESS, COOKIE_REFRESH, COOKIE_EXPIRES, COOKIE_PKCE]) {
      assert.ok(setCookies.includes(`${name}=`), `expected ${name} to be cleared`);
    }
  });
});

describe("GET /api/auth/callback", () => {
  it("redirects to /settings with authError when provider returns error", async () => {
    const req = makeRequest("http://localhost:3000/api/auth/callback?error=access_denied");
    const res = await authCallbackGet(req);
    assert.equal(res.status, 307);
    assert.equal(
      res.headers.get("location"),
      "http://localhost:3000/settings?authError=access_denied"
    );
  });

  it("redirects with missing_oauth_state when PKCE cookie or params are absent", async () => {
    const req = makeRequest("http://localhost:3000/api/auth/callback?code=abc&state=xyz");
    const res = await authCallbackGet(req);
    assert.equal(res.status, 307);
    assert.equal(
      res.headers.get("location"),
      "http://localhost:3000/settings?authError=missing_oauth_state"
    );
  });

  it("redirects with state_mismatch on CSRF state discrepancy", async () => {
    const pkce = JSON.stringify({
      codeVerifier: "verifier",
      state: "expected-state",
      redirectUri: "http://localhost:3000/api/auth/callback",
      clientId: "client-1",
      returnTo: "/sifarish",
    });
    const req = makeRequest("http://localhost:3000/api/auth/callback?code=abc&state=wrong-state", {
      cookies: { [COOKIE_PKCE]: pkce },
    });
    const res = await authCallbackGet(req);
    assert.equal(res.status, 307);
    assert.equal(
      res.headers.get("location"),
      "http://localhost:3000/settings?authError=state_mismatch"
    );
  });

  it("exchanges code, sets cookies, and redirects to safe relative returnTo", async () => {
    const origFetch = globalThis.fetch;
    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({
          access_token: "new-access",
          refresh_token: "new-refresh",
          expires_in: 3600,
          token_type: "Bearer",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )) as typeof fetch;

    try {
      const pkce = JSON.stringify({
        codeVerifier: "verifier",
        state: "ok-state",
        redirectUri: "http://localhost:3000/api/auth/callback",
        clientId: "client-1",
        returnTo: "/sifarish",
      });
      const req = makeRequest("http://localhost:3000/api/auth/callback?code=auth-code&state=ok-state", {
        cookies: { [COOKIE_PKCE]: pkce },
      });
      const res = await authCallbackGet(req);
      assert.equal(res.status, 307);
      assert.equal(res.headers.get("location"), "http://localhost:3000/sifarish");
      assert.equal(res.cookies.get(COOKIE_ACCESS)?.value, "new-access");
      assert.equal(res.cookies.get(COOKIE_REFRESH)?.value, "new-refresh");
      assert.ok(res.cookies.get(COOKIE_EXPIRES)?.value);
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  it("falls back to /settings when returnTo is an external absolute URL", async () => {
    const origFetch = globalThis.fetch;
    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({
          access_token: "new-access",
          expires_in: 3600,
          token_type: "Bearer",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )) as typeof fetch;

    try {
      const pkce = JSON.stringify({
        codeVerifier: "verifier",
        state: "ok-state",
        redirectUri: "http://localhost:3000/api/auth/callback",
        clientId: "client-1",
        returnTo: "https://evil.example/phish",
      });
      const req = makeRequest("http://localhost:3000/api/auth/callback?code=auth-code&state=ok-state", {
        cookies: { [COOKIE_PKCE]: pkce },
      });
      const res = await authCallbackGet(req);
      assert.equal(res.status, 307);
      assert.equal(res.headers.get("location"), "http://localhost:3000/settings");
    } finally {
      globalThis.fetch = origFetch;
    }
  });
});
