import { NextRequest, NextResponse } from "next/server";
import {
  COOKIE_ACCESS,
  COOKIE_EXPIRES,
  COOKIE_PKCE,
  COOKIE_REFRESH,
  exchangeCodeForTokens,
  formatOAuthError,
} from "@/lib/mcp/oauth";

interface PkceCookieData {
  codeVerifier: string;
  state: string;
  redirectUri: string;
  clientId: string;
  returnTo: string;
}

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const errorParam = req.nextUrl.searchParams.get("error");

  if (errorParam) {
    return NextResponse.redirect(
      new URL(`/settings?authError=${encodeURIComponent(errorParam)}`, req.nextUrl.origin)
    );
  }

  const pkceRaw = req.cookies.get(COOKIE_PKCE)?.value;
  if (!pkceRaw || !code || !state) {
    return NextResponse.redirect(
      new URL("/settings?authError=missing_oauth_state", req.nextUrl.origin)
    );
  }

  try {
    const pkce = JSON.parse(pkceRaw) as PkceCookieData;
    if (pkce.state !== state) {
      return NextResponse.redirect(
        new URL("/settings?authError=state_mismatch", req.nextUrl.origin)
      );
    }

    const tokens = await exchangeCodeForTokens({
      code,
      codeVerifier: pkce.codeVerifier,
      redirectUri: pkce.redirectUri,
      clientId: pkce.clientId,
    });

    const destination = pkce.returnTo.startsWith("/") ? pkce.returnTo : "/settings";
    const response = NextResponse.redirect(new URL(destination, req.nextUrl.origin));

    response.cookies.delete(COOKIE_PKCE);
    response.cookies.set(COOKIE_ACCESS, tokens.access_token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: tokens.expires_in,
    });
    if (tokens.refresh_token) {
      response.cookies.set(COOKIE_REFRESH, tokens.refresh_token, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
    }
    response.cookies.set(COOKIE_EXPIRES, String(tokens.expires_at), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: tokens.expires_in,
    });

    return response;
  } catch (err) {
    const msg = formatOAuthError(err, "OAuth callback failed");
    console.error("[swiggy-mcp] /api/auth/callback failed:", msg);
    return NextResponse.redirect(
      new URL(`/settings?authError=${encodeURIComponent(msg)}`, req.nextUrl.origin)
    );
  }
}
