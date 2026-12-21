"use client";

import { Suspense, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { BottomNav } from "./BottomNav";
import { DemoPanel } from "./DemoPanel";
import { SifarishDemoPromptProvider } from "./swiggy/SifarishDemoPrompt";

const LEGACY_SIFARISH_PREFIXES = ["/points", "/settings"];

export function PhoneFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isLegacyRoute = LEGACY_SIFARISH_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );

  return (
    <div className="min-h-dvh w-full bg-white md:flex md:h-dvh md:min-h-0 md:items-center md:justify-center md:overflow-hidden md:bg-[#e9e6e2] md:px-4 md:py-3">
      <div
        className="relative flex min-h-dvh w-full flex-col bg-white md:min-h-0 md:overflow-hidden md:rounded-[34px] md:border-[6px] md:border-[#18181b] md:shadow-[0_20px_56px_rgba(2,6,12,0.22)]"
        style={{
          height: undefined,
        }}
        data-phone-shell
      >
        <SifarishDemoPromptProvider>
          <div
            id="phone-viewport"
            className={`relative flex min-h-dvh flex-1 flex-col bg-white md:min-h-0 ${
              isLegacyRoute ? "overflow-y-auto no-scrollbar" : "overflow-hidden"
            }`}
          >
            {children}
          </div>
        </SifarishDemoPromptProvider>
        <Suspense fallback={null}>
          <DemoPanel />
        </Suspense>
        {isLegacyRoute && (
          <Suspense fallback={<div className="h-14 border-t border-line bg-white" />}>
            <BottomNav />
          </Suspense>
        )}
      </div>

      {/* Viewport-fitted desktop phone sizing so the entire device fits with zero page scroll */}
      <style jsx global>{`
        @media (min-width: 768px) {
          [data-phone-shell] {
            height: min(740px, calc(100dvh - 24px));
            width: min(372px, calc(min(740px, calc(100dvh - 24px)) * 0.485));
            min-width: 320px;
          }
        }
      `}</style>
    </div>
  );
}
