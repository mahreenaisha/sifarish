"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, EyeOff, Lock, Star, Users, X } from "lucide-react";
import { useSifarishStore } from "@/lib/store";
import type { VisitType } from "@/lib/types";

interface RateSheetProps {
  open: boolean;
  restaurantId: string;
  restaurantName: string;
  visitType?: VisitType;
  onClose: () => void;
  onSubmitted?: (result: { earnedPoints: number; capReached: boolean; rating: number }) => void;
}

export function RateSheet({
  open,
  restaurantId,
  restaurantName,
  visitType = "dineout",
  onClose,
  onSubmitted,
}: RateSheetProps) {
  const { privacy, incognitoMode, submitRating } = useSifarishStore();
  const [stars, setStars] = useState<number>(4);
  const [shared, setShared] = useState<boolean>(!incognitoMode);

  const effectiveShared = incognitoMode ? false : shared;

  const handleSubmit = () => {
    const res = submitRating({
      restaurantId,
      restaurantName,
      rating: stars,
      shared: effectiveShared,
      visitType,
    });
    onSubmitted?.({
      earnedPoints: res.earnedPoints,
      capReached: res.capReached,
      rating: stars,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center md:absolute">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ type: "spring", damping: 26, stiffness: 320 }}
            className="relative z-10 w-full max-w-[390px] rounded-t-3xl bg-white p-6 shadow-2xl md:rounded-3xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" />
                  Verified visit
                </span>
                <h2 className="mt-2 text-lg font-extrabold text-ink">
                  Rate {restaurantName}
                </h2>
                <p className="text-xs text-muted">
                  Quick star rating only. Earn +10 points (up to 5/week).
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="rounded-full p-1.5 text-muted hover:bg-surface hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="my-6 flex items-center justify-center gap-3">
              {[1, 2, 3, 4, 5].map((value) => {
                const active = value <= stars;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-label={`${value} stars`}
                    onClick={() => setStars(value)}
                    className="rounded-2xl p-1.5 transition-transform active:scale-90"
                  >
                    <Star
                      className={`h-9 w-9 transition-colors ${
                        active ? "fill-swiggy text-swiggy" : "text-[#d6d0ca]"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {incognitoMode ? (
              <div className="flex items-center justify-center gap-2 rounded-2xl bg-[#181b20] px-3 py-3 text-xs font-bold text-white">
                <EyeOff className="h-3.5 w-3.5 text-[#fde047]" />
                <span>Incognito ON — rating stays hidden from everyone</span>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 rounded-2xl bg-surface p-1.5">
                <button
                  type="button"
                  onClick={() => setShared(true)}
                  className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition-colors ${
                    shared ? "bg-white text-ink shadow-sm" : "text-muted"
                  }`}
                >
                  <Users className="h-3.5 w-3.5 text-swiggy" />
                  {privacy === "public" ? "Share on VIT" : "Share with friends"}
                </button>
                <button
                  type="button"
                  onClick={() => setShared(false)}
                  className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition-colors ${
                    !shared ? "bg-white text-ink shadow-sm" : "text-muted"
                  }`}
                >
                  <Lock className="h-3.5 w-3.5 text-muted" />
                  Keep private
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleSubmit}
              className="mt-5 w-full rounded-2xl bg-swiggy py-3.5 text-sm font-bold text-white transition-colors hover:bg-swiggy-hover"
            >
              Submit {stars}★ rating
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
