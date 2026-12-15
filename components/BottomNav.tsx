"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Home, Coins, Settings } from "lucide-react";

export function BottomNav() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const demoSuffix = searchParams.get("demo") === "1" ? "?demo=1" : "";

  const items = [
    { href: `/${demoSuffix}`, match: "/", label: "Home", icon: Home },
    { href: `/points${demoSuffix}`, match: "/points", label: "Points", icon: Coins },
    { href: `/settings${demoSuffix}`, match: "/settings", label: "Settings", icon: Settings },
  ];

  return (
    <nav
      aria-label="Primary navigation"
      className="sticky bottom-0 z-30 border-t border-line bg-white/95 backdrop-blur-md px-4 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      <div className="grid grid-cols-3 gap-1">
        {items.map((item) => {
          const active =
            item.match === "/" ? pathname === "/" : pathname.startsWith(item.match);
          const Icon = item.icon;
          return (
            <Link
              key={item.match}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-1 rounded-2xl py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? "text-swiggy bg-swiggy-soft/70"
                  : "text-muted hover:text-ink"
              }`}
            >
              <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 2} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
