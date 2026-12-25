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

  const promptSifarish = useCallback((_label?: string) => {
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
              initial={{ y: 56, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 56, opacity: 0 }}
              transition={{ type: "spring", damping: 28, stiffness: 360 }}
              className="relative z-10 w-full max-w-[390px] rounded-t-[26px] bg-white px-5 pt-4 pb-5 shadow-2xl"
            >
              <div className="mx-auto mb-3.5 h-1 w-9 rounded-full bg-line" />
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    style={{
                      background:
                        "linear-gradient(135deg, #2b135f 0%, #6e2170 55%, #d64e5a 100%)",
                    }}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
                  >
                    <Sparkles className="h-4.5 w-4.5" />
                  </span>
                  <div>
                    <h2 className="text-[15.5px] font-black leading-tight text-ink">
                      Try Sifarish
                    </h2>
                    <p className="text-[11.5px] font-medium text-muted">
                      Open the Sifarish tab to explore.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close prompt"
                  onClick={close}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface text-muted hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={close}
                  className="rounded-[13px] border border-line bg-white px-4 py-3 text-[12.5px] font-bold text-ink-soft hover:bg-surface"
                >
                  Dismiss
                </button>
                <button
                  type="button"
                  onClick={openSifarish}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[13px] bg-swiggy-orange py-3 text-[12.5px] font-extrabold text-white shadow-sm transition-colors hover:bg-swiggy-hover"
                >
                  Open Sifarish
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </SifarishDemoPromptContext.Provider>
  );
}
