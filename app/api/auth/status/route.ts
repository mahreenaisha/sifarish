import { NextRequest, NextResponse } from "next/server";
import { COOKIE_ACCESS, COOKIE_EXPIRES } from "@/lib/mcp/oauth";

export async function GET(req: NextRequest) {
  const accessToken = req.cookies.get(COOKIE_ACCESS)?.value;
  const expiresAtRaw = req.cookies.get(COOKIE_EXPIRES)?.value;
  const expiresAt = expiresAtRaw ? Number(expiresAtRaw) : undefined;
  const now = Math.floor(Date.now() / 1000);
  const connected = Boolean(accessToken && (!expiresAt || expiresAt > now));

  return NextResponse.json({
    connected,
    expiresAt: connected ? expiresAt : null,
  });
}
