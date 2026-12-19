"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Globe, Lock } from "lucide-react";
import type { PrivacyMode } from "@/lib/types";

interface PrivacySheetProps {
  open: boolean;
  initialChoice?: PrivacyMode;
  onContinue: (choice: PrivacyMode) => void;
  onCancel: () => void;
}

export function PrivacySheet({
  open,
  initialChoice = "private",
  onContinue,
  onCancel,
}: PrivacySheetProps) {
  const [choice, setChoice] = useState<PrivacyMode>(initialChoice);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center md:absolute">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ type: "spring", damping: 26, stiffness: 320 }}
            className="relative z-10 w-full max-w-[390px] rounded-t-3xl bg-white p-6 shadow-2xl md:rounded-3xl"
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line md:hidden" />
            <span className="inline-block rounded-full bg-swiggy-soft px-2.5 py-1 text-[11px] font-bold text-swiggy-orange">
              Sifarish · Account Privacy
            </span>
            <h2 className="mt-2.5 text-xl font-extrabold text-ink">
              Choose your account mode
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Only your star rating &amp; visited tag show up — never your live location or bill. Change anytime in Profile.
            </p>

            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                onClick={() => setChoice("private")}
                className={`flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                  choice === "private"
                    ? "border-swiggy-orange bg-swiggy-soft/50"
                    : "border-line bg-white hover:bg-surface"
                }`}
              >
                <div
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    choice === "private"
                      ? "bg-swiggy-orange text-white"
                      : "bg-surface text-ink"
                  }`}
                >
                  <Lock className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-ink">Private</span>
                    <span className="rounded-full bg-swiggy-soft px-2 py-0.5 text-[10px] font-bold text-swiggy-orange">
                      Default
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted">
                    Only accepted friends can see restaurants you share.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setChoice("public")}
                className={`flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                  choice === "public"
                    ? "border-swiggy-orange bg-swiggy-soft/50"
                    : "border-line bg-white hover:bg-surface"
                }`}
              >
                <div
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    choice === "public"
                      ? "bg-swiggy-orange text-white"
                      : "bg-surface text-ink"
                  }`}
                >
                  <Globe className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <span className="text-sm font-bold text-ink">Public</span>
                  <p className="mt-0.5 text-xs text-muted">
                    All verified VIT Vellore students can see your shared picks (campus-only).
                  </p>
                </div>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onContinue(choice)}
              className="mt-5 w-full rounded-2xl bg-swiggy-orange py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-swiggy-hover"
            >
              Continue as {choice === "public" ? "Public" : "Private"}
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
