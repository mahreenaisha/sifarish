export interface ParsedMcpResult<T = Record<string, unknown>> {
  ok: boolean;
  data?: T;
  raw?: Record<string, unknown>;
  error?: string;
}

interface RawToolResult {
  isError?: boolean;
  structuredContent?: Record<string, unknown>;
  content?: Array<{ type?: string; text?: string }>;
}

export function parseMcpToolResult<T = Record<string, unknown>>(
  result: RawToolResult
): ParsedMcpResult<T> {
  if (result.isError) {
    const firstText = result.content?.[0]?.text;
    if (firstText) {
      try {
        const parsedErr = JSON.parse(firstText) as { error?: { message?: string }; message?: string };
        return {
          ok: false,
          error: parsedErr.error?.message ?? parsedErr.message ?? firstText,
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
      const errObj = structured.error as { message?: string } | undefined;
      return { ok: false, error: errObj?.message ?? "MCP request failed" };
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
      const errObj = parsed.error as { message?: string } | undefined;
      return { ok: false, error: errObj?.message ?? "MCP request failed" };
    }
    const payload = (parsed.data ?? parsed) as T;
    return { ok: true, data: payload, raw: parsed };
  } catch {
    return { ok: false, error: textBlock };
  }
}
