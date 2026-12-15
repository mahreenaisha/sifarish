import { NextRequest, NextResponse } from "next/server";
import { NeedsAuthError, callDineoutTool } from "@/lib/mcp/client";
import { COOKIE_ACCESS, COOKIE_EXPIRES, COOKIE_REFRESH } from "@/lib/mcp/oauth";

const ALLOWED_TOOLS = new Set([
  "search_restaurants_dineout",
  "get_restaurant_details",
  "get_available_slots",
  "book_table",
  "get_booking_status",
]);

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ tool: string }> }
) {
  const { tool } = await context.params;

  if (!ALLOWED_TOOLS.has(tool)) {
    return NextResponse.json(
      { ok: false, error: `Tool "${tool}" is not allowlisted` },
      { status: 400 }
    );
  }

  let body: { args?: Record<string, unknown>; live?: boolean } = {};
  try {
    body = (await req.json()) as { args?: Record<string, unknown>; live?: boolean };
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }

  if (tool === "book_table" && body.live !== true) {
    return NextResponse.json(
      { ok: false, error: "Live booking toggle is off; refusing live book_table call" },
      { status: 403 }
    );
  }

  const accessToken = req.cookies.get(COOKIE_ACCESS)?.value;
  const refreshToken = req.cookies.get(COOKIE_REFRESH)?.value;
  const expiresAtRaw = req.cookies.get(COOKIE_EXPIRES)?.value;

  if (!accessToken) {
    return NextResponse.json(
      { ok: false, needsAuth: true, error: "Swiggy MCP is not connected" },
      { status: 401 }
    );
  }

  try {
    const { result, refreshed } = await callDineoutTool(tool, body.args ?? {}, {
      accessToken,
      refreshToken,
      expiresAt: expiresAtRaw ? Number(expiresAtRaw) : undefined,
    });

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error ?? "MCP tool failed" },
        { status: 502 }
      );
    }

    const response = NextResponse.json({
      ok: true,
      simulated: false,
      data: result.data,
      raw: result.raw,
    });

    if (refreshed) {
      response.cookies.set(COOKIE_ACCESS, refreshed.access_token, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: refreshed.expires_in,
      });
      if (refreshed.refresh_token) {
        response.cookies.set(COOKIE_REFRESH, refreshed.refresh_token, {
          httpOnly: true,
          sameSite: "lax",
          path: "/",
          maxAge: 60 * 60 * 24 * 30,
        });
      }
      response.cookies.set(COOKIE_EXPIRES, String(refreshed.expires_at), {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: refreshed.expires_in,
      });
    }

    return response;
  } catch (err) {
    if (err instanceof NeedsAuthError) {
      return NextResponse.json(
        { ok: false, needsAuth: true, error: err.message },
        { status: 401 }
      );
    }
    const message = err instanceof Error ? err.message : "MCP transport error";
    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}
