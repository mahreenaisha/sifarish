import { NextResponse } from "next/server";
import { COOKIE_ACCESS, COOKIE_EXPIRES, COOKIE_PKCE, COOKIE_REFRESH } from "@/lib/mcp/oauth";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(COOKIE_ACCESS);
  response.cookies.delete(COOKIE_REFRESH);
  response.cookies.delete(COOKIE_EXPIRES);
  response.cookies.delete(COOKIE_PKCE);
  return response;
}
