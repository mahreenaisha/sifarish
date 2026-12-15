"use client";

import { useSearchParams } from "next/navigation";

export function useDemoHref() {
  const searchParams = useSearchParams();
  const isDemo = searchParams.get("demo") === "1";
  return (path: string) => {
    if (!isDemo) return path;
    return path.includes("?") ? `${path}&demo=1` : `${path}?demo=1`;
  };
}
