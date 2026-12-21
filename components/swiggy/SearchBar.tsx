"use client";

import { Mic, Search, X } from "lucide-react";

interface SearchBarProps {
  value?: string;
  placeholder?: string;
  onChange?: (val: string) => void;
  onClear?: () => void;
  onClick?: () => void;
  readOnly?: boolean;
  autoFocus?: boolean;
  variant?: "elevated" | "subtle";
}

export function SearchBar({
  value = "",
  placeholder = "Try 'Cake'",
  onChange,
  onClear,
  onClick,
  readOnly = false,
  autoFocus = false,
  variant = "elevated",
}: SearchBarProps) {
  const isSubtle = variant === "subtle";

  return (
    <div
      role={readOnly ? "button" : undefined}
      tabIndex={readOnly ? 0 : undefined}
      data-demo-label={readOnly ? "Search" : undefined}
      onClick={readOnly ? onClick : undefined}
      className={`flex h-11 flex-1 items-center gap-2 rounded-[14px] px-3 ${
        isSubtle
          ? "bg-[#eceef1] text-ink"
          : "border border-black/8 bg-white shadow-[0_2px_10px_rgba(2,6,12,0.06)]"
      } ${readOnly ? "cursor-pointer" : ""}`}
    >
      {!value && <Search className="h-4 w-4 shrink-0 text-muted" strokeWidth={2.2} />}
      <input
        type="text"
        value={value}
        readOnly={readOnly}
        autoFocus={autoFocus}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        className={`w-full bg-transparent text-[13.5px] font-medium text-ink outline-none placeholder:text-muted ${
          readOnly ? "cursor-pointer" : ""
        }`}
      />
      {value && !readOnly && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={onClear}
          className="rounded-full p-0.5 text-muted hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>
      )}
      <span className="h-4 w-[1px] shrink-0 bg-line" />
      <Mic className="h-4 w-4 shrink-0 text-swiggy-orange" strokeWidth={2.2} />
    </div>
  );
}

interface VegToggleProps {
  checked: boolean;
  onChange: () => void;
  compact?: boolean;
}

export function VegToggle({ checked, onChange, compact = false }: VegToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label="Veg only"
      onClick={onChange}
      className={`flex shrink-0 flex-col items-center justify-center rounded-[12px] border bg-white px-2 transition-colors ${
        compact ? "h-10" : "h-11"
      } ${checked ? "border-veg" : "border-black/10"}`}
    >
      <span
        className={`text-[9px] font-extrabold leading-none tracking-tight ${
          checked ? "text-veg" : "text-ink"
        }`}
      >
        VEG
      </span>
      <span
        className={`mt-1 flex h-3.5 w-6.5 items-center rounded-full border p-[1.5px] transition-colors ${
          checked
            ? "justify-end border-veg bg-veg/15"
            : "justify-start border-line bg-[#f4f5f7]"
        }`}
      >
        <span className="flex h-2.5 w-2.5 items-center justify-center rounded-[2px] border border-veg bg-white">
          <span className="h-1 w-1 rounded-full bg-veg" />
        </span>
      </span>
    </button>
  );
}
