"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Eye,
  FastForward,
  RotateCcw,
  SlidersHorizontal,
  UserCheck,
  X,
} from "lucide-react";
import { useSifarishStore } from "@/lib/store";

export function DemoPanel() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const isDemo = searchParams.get("demo") === "1";

  const {
    currentUserId,
    viewAsUserId,
    liveBooking,
    setCurrentUserId,
    setViewAsUserId,
    setLiveBooking,
    fastForwardLatestBooking,
    resetDemo,
  } = useSifarishStore();

  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  if (!isDemo) return null;

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 2200);
  };

  const handleReset = () => {
    resetDemo();
    setOpen(false);
    router.push("/sifarish?demo=1");
  };

  const handlePersonaSwitch = (userId: string) => {
    setCurrentUserId(userId);
    setOpen(false);
    router.push("/sifarish?demo=1");
  };

  const handleViewAsRiya = () => {
    const next = viewAsUserId === "riya" ? null : "riya";
    setViewAsUserId(next);
    setOpen(false);
    router.push("/sifarish?demo=1");
  };

  const handleFastForward = () => {
    const updated = fastForwardLatestBooking();
    if (!updated) {
      showNotice("Book a table first to fast-forward a visit.");
      return;
    }
    setOpen(false);
    router.push(`/booking/${updated.orderId}?demo=1&rate=1`);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="fixed right-4 bottom-20 z-40 inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-2 text-xs font-extrabold text-white shadow-lg md:absolute md:right-3 md:bottom-20"
      >
        <SlidersHorizontal className="h-3.5 w-3.5 text-swiggy" />
        Demo
      </button>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 flex items-end justify-center md:absolute md:items-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="absolute inset-0 bg-ink/40 backdrop-blur-[1px]"
            />
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="relative z-10 w-full max-w-[390px] rounded-t-3xl bg-white p-5 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-swiggy">
                    Demo controls
                  </span>
                  <h2 className="text-base font-extrabold text-ink">
                    Walkthrough helper
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close demo panel"
                  className="rounded-full p-1.5 text-muted hover:bg-surface"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {notice && (
                <div className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
                  {notice}
                </div>
              )}

              <div className="mt-4 space-y-2.5">
                {/* Persona */}
                <div className="rounded-2xl border border-line bg-surface p-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
                    <UserCheck className="h-3.5 w-3.5 text-swiggy" />
                    Persona
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handlePersonaSwitch("me")}
                      className={`rounded-xl py-2 text-xs font-bold ${
                        currentUserId === "me"
                          ? "bg-swiggy text-white"
                          : "border border-line bg-white text-ink"
                      }`}
                    >
                      Aanya (6 friends)
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePersonaSwitch("newbie")}
                      className={`rounded-xl py-2 text-xs font-bold ${
                        currentUserId === "newbie"
                          ? "bg-swiggy text-white"
                          : "border border-line bg-white text-ink"
                      }`}
                    >
                      Kabir (empty state)
                    </button>
                  </div>
                </div>

                {/* View feed as Riya */}
                <button
                  type="button"
                  onClick={handleViewAsRiya}
                  className={`flex w-full items-center justify-between rounded-2xl border px-3.5 py-3 text-left text-xs font-bold ${
                    viewAsUserId === "riya"
                      ? "border-swiggy bg-swiggy-soft text-ink"
                      : "border-line bg-white text-ink"
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Eye className="h-4 w-4 text-swiggy" />
                    View feed as Riya
                  </span>
                  <span className="text-[11px] text-swiggy">
                    {viewAsUserId === "riya" ? "Active (tap to exit)" : "Off"}
                  </span>
                </button>

                {/* Live booking toggle */}
                <div className="flex items-center justify-between rounded-2xl border border-line bg-white px-3.5 py-2.5">
                  <div>
                    <p className="text-xs font-bold text-ink">Live MCP booking</p>
                    <p className="text-[10px] text-muted">
                      {liveBooking
                        ? "Calls real book_table on free deals"
                        : "Simulated confirm (safe default)"}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={liveBooking}
                    onClick={() => setLiveBooking(!liveBooking)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      liveBooking ? "bg-swiggy" : "bg-[#d6d0ca]"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                        liveBooking ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>

                {/* Fast-forward visit */}
                <button
                  type="button"
                  onClick={handleFastForward}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-swiggy py-3 text-xs font-bold text-white"
                >
                  <FastForward className="h-4 w-4" />
                  Fast-forward: visit done &amp; rate
                </button>

                {/* Reset demo */}
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border border-line bg-surface py-2.5 text-xs font-bold text-ink"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset demo
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
