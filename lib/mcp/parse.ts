export interface ParsedMcpResult<T = Record<string, unknown>> {
  ok: boolean;
  data?: T;
  raw?: Record<string, unknown>;
  error?: string;
  reportId?: string;
}

interface RawToolResult {
  isError?: boolean;
  structuredContent?: Record<string, unknown>;
  content?: Array<{ type?: string; text?: string }>;
}

function extractError(obj: {
  error?: { message?: string; reportId?: string };
  message?: string;
}): { error: string; reportId?: string } {
  const msg = obj.error?.message ?? obj.message ?? "MCP request failed";
  return { error: msg, reportId: obj.error?.reportId };
}

export function parseMcpToolResult<T = Record<string, unknown>>(
  result: RawToolResult
): ParsedMcpResult<T> {
  if (result.isError) {
    const firstText = result.content?.[0]?.text;
    if (firstText) {
      try {
        const parsedErr = JSON.parse(firstText) as {
          error?: { message?: string; reportId?: string };
          message?: string;
        };
        const { error, reportId } = extractError(parsedErr);
        return {
          ok: false,
          error: error === "MCP request failed" ? firstText : error,
          ...(reportId ? { reportId } : {}),
        };
      } catch {
        return { ok: false, error: firstText };
      }
    }
    return { ok: false, error: "Swiggy MCP tool returned an error" };
  }

  const structured = result.structuredContent;
  if (structured && Object.keys(structured).length > 0) {
    if (structured.success === false) {
      const { error, reportId } = extractError(
        structured as { error?: { message?: string; reportId?: string }; message?: string }
      );
      return { ok: false, error, ...(reportId ? { reportId } : {}) };
    }
    const payload = (structured.data ?? structured) as T;
    return { ok: true, data: payload, raw: structured };
  }

  const textBlock = result.content?.find((c) => typeof c.text === "string")?.text;
  if (!textBlock) {
    return { ok: false, error: "Empty response from Swiggy MCP" };
  }

  try {
    const parsed = JSON.parse(textBlock) as Record<string, unknown>;
    if (parsed.success === false) {
      const { error, reportId } = extractError(
        parsed as { error?: { message?: string; reportId?: string }; message?: string }
      );
      return { ok: false, error, ...(reportId ? { reportId } : {}) };
    }
    const payload = (parsed.data ?? parsed) as T;
    return { ok: true, data: payload, raw: parsed };
  } catch {
    return { ok: false, error: textBlock };
  }
}
