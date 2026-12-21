"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Sparkles, X } from "lucide-react";

interface SifarishDemoPromptContextValue {
  promptSifarish: (featureLabel?: string) => void;
}

const SifarishDemoPromptContext = createContext<SifarishDemoPromptContextValue>({
  promptSifarish: () => {},
});

export function useSifarishDemoPrompt() {
  return useContext(SifarishDemoPromptContext);
}

/**
 * Extracts a short human-readable label from a clicked DOM element
 * so the demo prompt can tell the user what they tapped.
 */
function inferElementLabel(el: HTMLElement): string | undefined {
  const explicit = el.getAttribute("data-demo-label") || el.getAttribute("aria-label");
  if (explicit) return explicit.trim().slice(0, 32);
  const text = el.textContent
    ?.replace(/[\p{Extended_Pictographic}\uFE0F]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return undefined;
  return text.length > 28 ? `${text.slice(0, 27)}…` : text;
}

/**
 * Reusable click-capture handler for Swiggy shell pages.
 * Any tap on an interactive element that is NOT marked `data-sifarish-entry="true"`
 * is intercepted and prompts the user to explore Sifarish from the sub-tabs.
 */
export function useNonSifarishGuard() {
  const { promptSifarish } = useSifarishDemoPrompt();

  return useCallback(
    (e: MouseEvent<HTMLElement>) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest("[data-sifarish-entry='true']")) return;
      const interactive = target.closest(
        "a, button, [role='button'], [role='switch'], [role='tab']"
      ) as HTMLElement | null;
      if (!interactive) return;

      e.preventDefault();
      e.stopPropagation();
      promptSifarish(inferElementLabel(interactive));
    },
    [promptSifarish]
  );
}

export function SifarishDemoPromptProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [featureLabel, setFeatureLabel] = useState<string | undefined>(undefined);

  const promptSifarish = useCallback((label?: string) => {
    setFeatureLabel(label);
    setOpen(true);
  }, []);

  const close = useCallback(() => setOpen(false), []);

  const openSifarish = useCallback(() => {
    setOpen(false);
    router.push("/sifarish");
  }, [router]);

  return (
    <SifarishDemoPromptContext.Provider value={{ promptSifarish }}>
      {children}

      <AnimatePresence>
        {open && (
          <div
            data-sifarish-entry="true"
            className="fixed inset-0 z-50 flex items-end justify-center md:absolute"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={close}
              className="absolute inset-0 bg-[#120b20]/55 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ y: 70, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 70, opacity: 0 }}
              transition={{ type: "spring", damping: 28, stiffness: 340 }}
              className="relative z-10 w-full max-w-[390px] overflow-hidden rounded-t-[28px] bg-white shadow-2xl"
            >
              <div
                style={{
                  background:
                    "linear-gradient(135deg, #2b135f 0%, #6e2170 55%, #d64e5a 100%)",
                }}
                className="flex items-start justify-between gap-3 px-5 pt-4 pb-5 text-white"
              >
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/18 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#fde047]">
                    <Sparkles className="h-3 w-3" />
                    Sifarish Hackathon Demo
                  </span>
                  <h2 className="mt-2 text-[17.5px] font-black leading-snug">
                    {featureLabel
                      ? `"${featureLabel}" isn’t part of this demo`
                      : "Explore Sifarish in the sub-tabs"}
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close prompt"
                  onClick={close}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3.5 p-5">
                <p className="text-[12.5px] leading-relaxed text-ink-soft">
                  This Swiggy clone showcases{" "}
                  <strong className="font-extrabold text-[#6e2170]">Sifarish</strong>{" "}
                  — our student social dining &amp; ordering experience. Tap the{" "}
                  <strong className="font-extrabold text-ink">Sifarish</strong> tab in the{" "}
                  <strong className="font-extrabold text-ink">Food sub-tabs</strong> (or go
                  via <strong className="font-extrabold text-ink">Account → Student Rewards</strong>).
                </p>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={close}
                    className="rounded-[14px] border border-line bg-surface py-3 text-[12.5px] font-extrabold text-ink transition-colors hover:bg-[#eceef2]"
                  >
                    Stay here
                  </button>
                  <button
                    type="button"
                    onClick={openSifarish}
                    className="inline-flex items-center justify-center gap-1.5 rounded-[14px] bg-swiggy-orange py-3 text-[12.5px] font-extrabold text-white shadow-sm transition-colors hover:bg-swiggy-hover"
                  >
                    Open Sifarish
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </SifarishDemoPromptContext.Provider>
  );
}
