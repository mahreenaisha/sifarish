import { NextRequest, NextResponse } from "next/server";
import {
  COOKIE_PKCE,
  SWIGGY_MCP_BASE,
  formatOAuthError,
  generatePkcePair,
  getOrRegisterClientId,
} from "@/lib/mcp/oauth";

export async function GET(req: NextRequest) {
  try {
    const origin = req.nextUrl.origin;
    const redirectUri = `${origin}/api/auth/callback`;
    const returnTo = req.nextUrl.searchParams.get("returnTo") ?? "/settings";

    const clientId = await getOrRegisterClientId(redirectUri);
    const { codeVerifier, codeChallenge, state } = generatePkcePair();

    const authUrl = new URL(`${SWIGGY_MCP_BASE}/auth/authorize`);
    authUrl.searchParams.set("response_type", "code");
    authUrl.searchParams.set("client_id", clientId);
    authUrl.searchParams.set("redirect_uri", redirectUri);
    authUrl.searchParams.set("code_challenge", codeChallenge);
    authUrl.searchParams.set("code_challenge_method", "S256");
    authUrl.searchParams.set("state", state);
    authUrl.searchParams.set("scope", "mcp:tools");

    const response = NextResponse.redirect(authUrl.toString());
    response.cookies.set(
      COOKIE_PKCE,
      JSON.stringify({ codeVerifier, state, redirectUri, clientId, returnTo }),
      {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 600,
      }
    );

    return response;
  } catch (err) {
    const msg = formatOAuthError(err, "OAuth start failed");
    console.error("[swiggy-mcp] /api/auth/login failed:", msg);
    return NextResponse.redirect(
      new URL(`/settings?authError=${encodeURIComponent(msg)}`, req.nextUrl.origin)
    );
  }
}
