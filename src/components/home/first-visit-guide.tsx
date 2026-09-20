"use client";

import { ArrowRight, Compass, Search, Sparkles, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";

interface GuideStep {
  id: string;
  selectors: readonly string[];
  badge: string;
  title: string;
  description: string;
  icon: typeof Search;
}

const GUIDE_STEPS: readonly GuideStep[] = [
  {
    id: "search",
    selectors: [
      '[data-guide-target="header-search"]',
      '[data-guide-target="mobile-search"]',
    ],
    badge: "Step 1 of 2",
    title: "Start here!",
    description:
      "Search 2,840+ items using keywords, phrases, or wildcards like run*.",
    icon: Search,
  },
  {
    id: "navigation",
    selectors: [
      '[data-guide-target="header-nav"]',
      '[data-guide-target="mobile-menu"]',
    ],
    badge: "Step 2 of 2",
    title: "Browse departments",
    description:
      "Or browse by department — Men, Women, Footwear, Sports, and Accessories.",
    icon: Compass,
  },
];

const CARD_WIDTH = 320;
const VIEWPORT_PADDING = 16;

interface AnchorCoords {
  top: number;
  left: number;
  arrowLeft: number;
}

function findVisibleTarget(selectors: readonly string[]): HTMLElement | null {
  if (typeof document === "undefined") {
    return null;
  }
  for (const selector of selectors) {
    const el = document.querySelector<HTMLElement>(selector);
    if (el) {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        return el;
      }
    }
  }
  return null;
}

function computeAnchorCoords(target: HTMLElement | null): AnchorCoords {
  if (typeof window === "undefined") {
    return { top: 80, left: 24, arrowLeft: 48 };
  }

  const maxLeft = Math.max(
    VIEWPORT_PADDING,
    window.innerWidth - CARD_WIDTH - VIEWPORT_PADDING,
  );

  if (!target) {
    return {
      top: 78,
      left: Math.min(maxLeft, Math.max(VIEWPORT_PADDING, window.innerWidth - CARD_WIDTH - 24)),
      arrowLeft: CARD_WIDTH - 48,
    };
  }

  const rect = target.getBoundingClientRect();
  const targetCenterX = rect.left + rect.width / 2;
  const clampedLeft = Math.min(
    maxLeft,
    Math.max(VIEWPORT_PADDING, targetCenterX - CARD_WIDTH / 2),
  );
  const arrowLeft = Math.min(
    CARD_WIDTH - 28,
    Math.max(24, targetCenterX - clampedLeft),
  );

  return {
    top: Math.max(72, rect.bottom + 14),
    left: clampedLeft,
    arrowLeft,
  };
}

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export interface FirstVisitGuideProps {
  delayMs?: number;
}

export function FirstVisitGuide({ delayMs = 3000 }: FirstVisitGuideProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    getClientSnapshot,
    getServerSnapshot,
  );
  const [stepIndex, setStepIndex] = useState<number | null>(null);
  const [coords, setCoords] = useState<AnchorCoords>({
    top: 78,
    left: 24,
    arrowLeft: 48,
  });

  const activeStep = stepIndex !== null ? GUIDE_STEPS[stepIndex] ?? null : null;

  const dismiss = useCallback(() => {
    setStepIndex(null);
  }, []);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      const initialTarget = findVisibleTarget(GUIDE_STEPS[0]?.selectors ?? []);
      setCoords(computeAnchorCoords(initialTarget));
      setStepIndex(0);
    }, delayMs);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [delayMs]);

  useEffect(() => {
    if (!activeStep) {
      return;
    }

    const target = findVisibleTarget(activeStep.selectors);
    if (target) {
      target.setAttribute("data-guide-active", "true");
    }

    function updatePosition(): void {
      const currentTarget = findVisibleTarget(activeStep?.selectors ?? []);
      setCoords(computeAnchorCoords(currentTarget));
    }

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        dismiss();
      }
    }

    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, { passive: true });
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      if (target) {
        target.removeAttribute("data-guide-active");
      }
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeStep, dismiss]);

  function handleNext(): void {
    if (stepIndex === null) {
      return;
    }
    const nextIndex = stepIndex + 1;
    if (nextIndex >= GUIDE_STEPS.length) {
      dismiss();
      return;
    }
    const nextStep = GUIDE_STEPS[nextIndex];
    if (nextStep) {
      const nextTarget = findVisibleTarget(nextStep.selectors);
      setCoords(computeAnchorCoords(nextTarget));
      setStepIndex(nextIndex);
    }
  }

  if (!isClient) {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {activeStep ? (
        <motion.aside
          key="first-visit-guide"
          role="dialog"
          aria-label="Quick storefront guide"
          aria-live="polite"
          initial={{ opacity: 0, y: -10, scale: 0.96 }}
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
            top: coords.top,
            left: coords.left,
          }}
          exit={{ opacity: 0, y: -8, scale: 0.96 }}
          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          style={{ width: CARD_WIDTH }}
          className="fixed z-50"
        >
          <motion.div
            animate={{ y: [0, -3, 0] }}
            transition={{
              duration: 3.2,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
            className="rainbow-border-always rounded-2xl shadow-[0_18px_40px_-10px_rgba(28,27,25,0.3)] dark:shadow-[0_20px_44px_-10px_rgba(0,0,0,0.75)]"
          >
            <div className="relative rounded-2xl border border-border bg-card p-4 text-card-foreground">
              <motion.div
                aria-hidden="true"
                animate={{ y: [0, -4, 0], x: [0, -1.5, 0] }}
                transition={{
                  duration: 2.4,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{
                  left: Math.min(CARD_WIDTH - 92, Math.max(8, coords.arrowLeft - 26)),
                }}
                className="pointer-events-none absolute -top-9 z-20"
              >
                <svg
                  width="84"
                  height="82"
                  viewBox="0 0 88 86"
                  fill="none"
                  className="drop-shadow-[0_8px_10px_rgba(28,27,25,0.32)] dark:drop-shadow-[0_10px_14px_rgba(0,0,0,0.68)]"
                >
                  <defs>
                    <linearGradient
                      id="guide-arrow-rainbow"
                      x1="74"
                      y1="82"
                      x2="24"
                      y2="6"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="var(--card)" stopOpacity="0" />
                      <stop offset="22%" stopColor="var(--card)" stopOpacity="0.35" />
                      <stop offset="42%" stopColor="#ea4335" stopOpacity="0.95">
                        <animate
                          attributeName="stop-color"
                          values="#ea4335;#fbbc05;#34a853;#4285f4;#ea4335"
                          dur="3.6s"
                          repeatCount="indefinite"
                        />
                      </stop>
                      <stop offset="68%" stopColor="#fbbc05" stopOpacity="1">
                        <animate
                          attributeName="stop-color"
                          values="#fbbc05;#34a853;#4285f4;#ea4335;#fbbc05"
                          dur="3.6s"
                          repeatCount="indefinite"
                        />
                      </stop>
                      <stop offset="86%" stopColor="#34a853" stopOpacity="1">
                        <animate
                          attributeName="stop-color"
                          values="#34a853;#4285f4;#ea4335;#fbbc05;#34a853"
                          dur="3.6s"
                          repeatCount="indefinite"
                        />
                      </stop>
                      <stop offset="100%" stopColor="#4285f4" stopOpacity="1">
                        <animate
                          attributeName="stop-color"
                          values="#4285f4;#ea4335;#fbbc05;#34a853;#4285f4"
                          dur="3.6s"
                          repeatCount="indefinite"
                        />
                      </stop>
                    </linearGradient>
                  </defs>
                  <path
                    d="M82 82 C82 64, 72 52, 54 46 C41 42, 36 33, 34 22 L43 23 C45 23.2, 46.2 21, 44.8 19.4 L28 5.2 C26.8 4.2, 25 4.4, 24.1 5.7 L12.2 22.8 C11.1 24.4, 12.4 26.5, 14.3 26.2 L22 24.8 C23.5 39, 32.5 50.5, 48 55.5 C61 59.8, 65 68.5, 65 82 Z"
                    fill="url(#guide-arrow-rainbow)"
                  />
                </svg>
              </motion.div>

              <div className="flex items-start justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/12 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.12em] text-primary uppercase">
                  <Sparkles className="size-3" aria-hidden="true" />
                  <span>{activeStep.badge}</span>
                </div>

                <button
                  type="button"
                  onClick={dismiss}
                  aria-label="Dismiss guide"
                  className="inline-flex size-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-2.5 flex items-start gap-2.5">
                <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-surface text-primary">
                  <activeStep.icon className="size-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-heading text-sm font-semibold text-foreground">
                    {activeStep.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {activeStep.description}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  {GUIDE_STEPS.map((step, index) => (
                    <span
                      key={step.id}
                      className={
                        index === stepIndex
                          ? "h-1.5 w-4 rounded-full bg-primary transition-all"
                          : "size-1.5 rounded-full bg-border transition-all"
                      }
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={dismiss}
                    className="px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Skip
                  </button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleNext}
                    className="h-7 rounded-full px-3 text-xs font-semibold"
                  >
                    <span>
                      {stepIndex === GUIDE_STEPS.length - 1 ? "Got it" : "Next"}
                    </span>
                    {stepIndex !== null && stepIndex < GUIDE_STEPS.length - 1 ? (
                      <ArrowRight className="size-3" aria-hidden="true" />
                    ) : null}
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.aside>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
