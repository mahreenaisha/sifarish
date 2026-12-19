"use client";

import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";

export function GroupedCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`overflow-hidden rounded-[20px] bg-white shadow-[0_2px_10px_rgba(2,6,12,0.05)] ${className}`}
    >
      {children}
    </div>
  );
}

export function GroupedRow({
  icon,
  title,
  subtitle,
  trailing,
  onClick,
}: {
  icon?: ReactNode;
  title: ReactNode;
  subtitle?: string;
  trailing?: ReactNode;
  onClick?: () => void;
}) {
  const inner = (
    <div className="flex w-full items-center gap-3 px-4 py-3.5 text-left">
      {icon && <div className="shrink-0">{icon}</div>}
      <div className="min-w-0 flex-1">
        <div className="text-[13.5px] font-extrabold text-ink">{title}</div>
        {subtitle && (
          <p className="mt-0.5 truncate text-[11.5px] text-muted">{subtitle}</p>
        )}
      </div>
      <div className="shrink-0">
        {trailing ?? <ChevronRight className="h-4 w-4 text-muted" />}
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="block w-full border-b border-divider transition-colors last:border-b-0 hover:bg-surface"
      >
        {inner}
      </button>
    );
  }

  return (
    <div className="border-b border-divider last:border-b-0">{inner}</div>
  );
}
