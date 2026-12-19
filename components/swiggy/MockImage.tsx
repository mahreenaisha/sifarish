"use client";

import { useState } from "react";
import { UtensilsCrossed } from "lucide-react";

interface MockImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function MockImage({
  src,
  alt,
  className = "h-full w-full object-cover",
  fallbackLabel,
}: MockImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#f8f2ec] to-[#ece3da] text-[#8d6e63]">
        <UtensilsCrossed className="h-6 w-6 opacity-70" />
        {fallbackLabel && (
          <span className="mt-1 px-2 text-center text-[10px] font-bold leading-tight text-ink-soft">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
