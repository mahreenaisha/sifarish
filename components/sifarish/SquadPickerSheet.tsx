"use client";

import { Check, Users, X } from "lucide-react";
import { UserAvatar } from "@/components/swiggy/UserAvatar";
import type { User } from "@/lib/types";

interface SquadPickerSheetProps {
  open: boolean;
  friends: User[];
  selectedIds: string[];
  onToggle: (userId: string) => void;
  onClear: () => void;
  onClose: () => void;
}

export function SquadPickerSheet({
  open,
  friends,
  selectedIds,
  onToggle,
  onClear,
  onClose,
}: SquadPickerSheetProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pick friends going with you"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[390px] overflow-hidden rounded-[26px] border border-[#7b2a6e]/45 bg-[#15111f] text-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#6e2170]/40 text-[#f47b86]">
              <Users className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-[14px] font-black">Going with…</h3>
              <p className="text-[10.5px] text-white/55">
                Rank spots by overlap with your squad
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close squad picker"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[48vh] space-y-2 overflow-y-auto p-4 no-scrollbar">
          {friends.length === 0 ? (
            <p className="py-6 text-center text-xs text-white/55">
              Add friends in your profile to match group picks.
            </p>
          ) : (
            friends.map((friend) => {
              const selected = selectedIds.includes(friend.id);
              return (
                <button
                  key={friend.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onToggle(friend.id)}
                  className={`flex w-full items-center justify-between rounded-2xl border px-3 py-2.5 text-left transition-colors ${
                    selected
                      ? "border-[#f47b86] bg-[#6e2170]/25"
                      : "border-white/8 bg-[#1d1828] hover:border-white/20"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <UserAvatar user={friend} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-extrabold text-white">
                        {friend.name}
                      </p>
                      <p className="truncate text-[10.5px] text-white/55">
                        {friend.handle}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                      selected
                        ? "border-[#f47b86] bg-[#f47b86] text-[#111317]"
                        : "border-white/25 text-transparent"
                    }`}
                  >
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center gap-2 border-t border-white/10 p-3.5">
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="rounded-xl border border-white/15 px-3.5 py-2.5 text-[12px] font-bold text-white/80 hover:bg-white/5"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "linear-gradient(135deg, #5e1d67 0%, #c84558 100%)",
            }}
            className="flex-1 rounded-xl py-2.5 text-[12.5px] font-extrabold text-white"
          >
            {selectedIds.length === 0
              ? "Done"
              : `Match for ${selectedIds.length} ${selectedIds.length === 1 ? "friend" : "friends"}`}
          </button>
        </div>
      </div>
    </div>
  );
}
