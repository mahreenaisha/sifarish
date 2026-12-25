import assert from "node:assert/strict";
import crypto from "node:crypto";
import { describe, it } from "node:test";
import { isAuthError } from "@/lib/mcp/client";
import {
  ensureSystemCaTrust,
  formatOAuthError,
  generatePkcePair,
  getOrRegisterClientId,
} from "@/lib/mcp/oauth";
import { parseMcpToolResult } from "@/lib/mcp/parse";

describe("Swiggy MCP parseMcpToolResult (Builders Club spec)", () => {
  it("unwraps structuredContent.data when present", () => {
    const res = parseMcpToolResult<{ restaurant: { id: string; name: string } }>({
      structuredContent: {
        statusCode: 0,
        data: {
          restaurant: { id: "r_1", name: "Zaitoon Katpadi" },
        },
      },
    });
    assert.equal(res.ok, true);
    assert.equal(res.data?.restaurant.name, "Zaitoon Katpadi");
    assert.equal(res.raw?.statusCode, 0);
  });

  it("falls back to JSON text envelope when structuredContent is empty", () => {
    const res = parseMcpToolResult<{ orderId: string; status: string }>({
      structuredContent: {},
      content: [
        {
          type: "text",
          text: JSON.stringify({
            success: true,
            data: { orderId: "ORD-99", status: "confirmed" },
          }),
        },
      ],
    });
    assert.equal(res.ok, true);
    assert.deepEqual(res.data, { orderId: "ORD-99", status: "confirmed" });
  });

  it("handles success:false envelope and preserves reportId", () => {
    const res = parseMcpToolResult({
      content: [
        {
          type: "text",
          text: JSON.stringify({
            success: false,
            error: {
              message: "Selected slot is no longer available",
              reportId: "ERR-ABC123-DE45",
            },
          }),
        },
      ],
    });
    assert.equal(res.ok, false);
    assert.equal(res.error, "Selected slot is no longer available");
    assert.equal(res.reportId, "ERR-ABC123-DE45");
  });

  it("handles isError:true with JSON error and reportId", () => {
    const res = parseMcpToolResult({
      isError: true,
      content: [
        {
          type: "text",
          text: JSON.stringify({
            error: { message: "Invalid restaurantId", reportId: "ERR-999" },
          }),
        },
      ],
    });
    assert.equal(res.ok, false);
    assert.equal(res.error, "Invalid restaurantId");
    assert.equal(res.reportId, "ERR-999");
  });

  it("handles isError:true with plain text message (Dineout fallback)", () => {
    const res = parseMcpToolResult({
      isError: true,
      content: [{ type: "text", text: "Upstream timeout while checking slots" }],
    });
    assert.equal(res.ok, false);
    assert.equal(res.error, "Upstream timeout while checking slots");
  });

  it("rejects empty MCP response cleanly", () => {
    const res = parseMcpToolResult({ content: [] });
    assert.equal(res.ok, false);
    assert.match(res.error ?? "", /Empty response/i);
  });

  it("returns plain non-JSON text as error when not structured", () => {
    const res = parseMcpToolResult({
      content: [{ type: "text", text: "Service temporarily unavailable" }],
    });
    assert.equal(res.ok, false);
    assert.equal(res.error, "Service temporarily unavailable");
  });
});

describe("Swiggy MCP OAuth 2.1 PKCE helpers", () => {
  it("generates valid S256 PKCE verifier/challenge pairs", () => {
    const pair = generatePkcePair();
    assert.ok(pair.codeVerifier.length >= 43);
    assert.match(pair.codeVerifier, /^[A-Za-z0-9_-]+$/);
    const expected = crypto
      .createHash("sha256")
      .update(pair.codeVerifier)
      .digest("base64url");
    assert.equal(pair.codeChallenge, expected);
    assert.ok(pair.state.length >= 16);
  });

  it("generates unique pairs on every call", () => {
    const a = generatePkcePair();
    const b = generatePkcePair();
    assert.notEqual(a.codeVerifier, b.codeVerifier);
    assert.notEqual(a.state, b.state);
  });

  it("formats OAuth errors with nested cause code and message", () => {
    const err = new Error("fetch failed", {
      cause: Object.assign(new Error("certificate has expired"), {
        code: "CERT_HAS_EXPIRED",
      }),
    });
    const formatted = formatOAuthError(err, "fallback");
    assert.equal(formatted, "fetch failed (CERT_HAS_EXPIRED: certificate has expired)");
    assert.equal(formatOAuthError(new Error("boom"), "fallback"), "boom");
    assert.equal(formatOAuthError("non-error", "fallback"), "fallback");
  });

  it("runs ensureSystemCaTrust idempotently without throwing", () => {
    assert.doesNotThrow(() => {
      ensureSystemCaTrust();
      ensureSystemCaTrust();
    });
  });

  it("handles unwritable client cache paths and reuses in-memory client_id", async () => {
    const origPath = process.env.MCP_CLIENT_CACHE_PATH;
    const origFetch = globalThis.fetch;
    let registerCalls = 0;

    process.env.MCP_CLIENT_CACHE_PATH = "/nonexistent-readonly-dir/sub/.mcp-client.json";
    globalThis.fetch = (async () => {
      registerCalls += 1;
      return new Response(JSON.stringify({ client_id: "dcr-client-42" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }) as typeof fetch;

    try {
      const redirect = "https://example.vercel.app/api/auth/callback";
      const first = await getOrRegisterClientId(redirect);
      const second = await getOrRegisterClientId(redirect);
      assert.equal(first, "dcr-client-42");
      assert.equal(second, "dcr-client-42");
      assert.equal(registerCalls, 1);
    } finally {
      globalThis.fetch = origFetch;
      if (origPath === undefined) delete process.env.MCP_CLIENT_CACHE_PATH;
      else process.env.MCP_CLIENT_CACHE_PATH = origPath;
    }
  });
});

describe("Swiggy MCP isAuthError classification", () => {
  it("detects HTTP 401, HTTP 419 (session revoked), and JSON-RPC -32001", () => {
    assert.equal(isAuthError({ status: 401 }), true);
    assert.equal(isAuthError({ status: 419 }), true);
    assert.equal(isAuthError({ code: -32001 }), true);
    assert.equal(isAuthError({ body: { error: { code: -32001 } } }), true);
    assert.equal(isAuthError(new Error("Request failed with 401")), true);
    assert.equal(isAuthError(new Error("Session expired: 419")), true);
  });

  it("does not misclassify non-auth HTTP errors", () => {
    assert.equal(isAuthError({ status: 400 }), false);
    assert.equal(isAuthError({ status: 500 }), false);
    assert.equal(isAuthError({ status: 502 }), false);
    assert.equal(isAuthError(new Error("slot unavailable")), false);
  });
});
