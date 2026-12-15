import { Suspense, type ReactNode } from "react";
import { BottomNav } from "./BottomNav";
import { DemoPanel } from "./DemoPanel";

export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh w-full md:flex md:items-center md:justify-center md:bg-[#efeae5] md:py-6 md:px-4">
      <div className="relative flex min-h-dvh w-full flex-col bg-white md:min-h-0 md:h-[844px] md:w-[390px] md:overflow-hidden md:rounded-[40px] md:border-[8px] md:border-[#1e1a17] md:shadow-[0_24px_70px_rgba(30,26,23,0.18)]">
        <div className="flex-1 overflow-y-auto no-scrollbar">
          {children}
        </div>
        <Suspense fallback={null}>
          <DemoPanel />
        </Suspense>
        <Suspense fallback={<div className="h-16 border-t border-line bg-white" />}>
          <BottomNav />
        </Suspense>
      </div>
    </div>
  );
}
