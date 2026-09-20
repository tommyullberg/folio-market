"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  type ReactNode,
  useCallback,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import {
  FlyToCartContext,
  type FlyToCartRequest,
} from "@/components/motion/fly-to-cart-context";
import { buildMyntraImageUrl } from "@/lib/image-url";

interface ActiveGhost {
  id: number;
  imageUrl: string;
  alt: string;
  width: number;
  height: number;
  pathX: number[];
  pathY: number[];
  onArrive?: () => void;
}

const ARC_SAMPLES = 16;

function buildQuadraticArc(
  startX: number,
  startY: number,
  endX: number,
  endY: number,
): { pathX: number[]; pathY: number[] } {
  const dx = endX - startX;
  const dy = endY - startY;
  const distance = Math.hypot(dx, dy);

  const midY = (startY + endY) / 2;
  const arcLift = Math.min(68, distance * 0.12);
  const controlX = startX + dx * 0.38;
  const controlY = Math.max(
    Math.min(startY, endY) + 12,
    midY - arcLift,
  );

  const pathX: number[] = [];
  const pathY: number[] = [];

  for (let i = 0; i <= ARC_SAMPLES; i++) {
    const t = i / ARC_SAMPLES;
    const oneMinusT = 1 - t;
    const x =
      oneMinusT * oneMinusT * startX +
      2 * oneMinusT * t * controlX +
      t * t * endX;
    const y =
      oneMinusT * oneMinusT * startY +
      2 * oneMinusT * t * controlY +
      t * t * endY;
    pathX.push(x);
    pathY.push(y);
  }

  return { pathX, pathY };
}

function findVisibleCartTarget(): HTMLElement | null {
  if (typeof document === "undefined") {
    return null;
  }
  const candidates = document.querySelectorAll<HTMLElement>(
    '[data-cart-target="true"]',
  );
  for (const el of candidates) {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return el;
    }
  }
  return null;
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export interface FlyToCartProviderProps {
  children: ReactNode;
}

export function FlyToCartProvider({ children }: FlyToCartProviderProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    getClientSnapshot,
    getServerSnapshot,
  );
  const [ghosts, setGhosts] = useState<ActiveGhost[]>([]);
  const nextIdRef = useRef(1);

  const launchFlyToCart = useCallback((request: FlyToCartRequest) => {
    if (
      typeof window === "undefined" ||
      prefersReducedMotion() ||
      !request.sourceElement
    ) {
      request.onArrive?.();
      return;
    }

    const targetEl = findVisibleCartTarget();
    if (!targetEl) {
      request.onArrive?.();
      return;
    }

    const sourceRect = request.sourceElement.getBoundingClientRect();
    const targetRect = targetEl.getBoundingClientRect();

    if (sourceRect.width <= 0 || sourceRect.height <= 0) {
      request.onArrive?.();
      return;
    }

    const id = nextIdRef.current++;
    const ghostWidth = Math.min(sourceRect.width, 150);
    const ghostHeight = Math.min(sourceRect.height, 188);

    const startCenterX = sourceRect.left + sourceRect.width / 2;
    const startCenterY = sourceRect.top + sourceRect.height / 2;
    const endCenterX = targetRect.left + targetRect.width / 2;
    const endCenterY = targetRect.top + targetRect.height / 2;

    const { pathX, pathY } = buildQuadraticArc(
      startCenterX - ghostWidth / 2,
      startCenterY - ghostHeight / 2,
      endCenterX - ghostWidth / 2,
      endCenterY - ghostHeight / 2,
    );

    setGhosts((prev) => [
      ...prev,
      {
        id,
        imageUrl: buildMyntraImageUrl(request.imageUrl, "thumb"),
        alt: request.alt,
        width: ghostWidth,
        height: ghostHeight,
        pathX,
        pathY,
        onArrive: request.onArrive,
      },
    ]);
  }, []);

  const handleComplete = useCallback((ghost: ActiveGhost) => {
    setGhosts((prev) => prev.filter((item) => item.id !== ghost.id));
    ghost.onArrive?.();
  }, []);

  const value = useMemo(() => ({ launchFlyToCart }), [launchFlyToCart]);

  return (
    <FlyToCartContext.Provider value={value}>
      {children}
      {isClient
        ? createPortal(
            <div
              aria-hidden="true"
              className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
            >
              <AnimatePresence>
                {ghosts.map((ghost) => (
                  <motion.div
                    key={ghost.id}
                    initial={{
                      x: ghost.pathX[0],
                      y: ghost.pathY[0],
                      scale: 0.96,
                      opacity: 0.96,
                      rotate: 0,
                    }}
                    animate={{
                      x: ghost.pathX,
                      y: ghost.pathY,
                      scale: [0.96, 0.72, 0.42, 0.14],
                      opacity: [0.96, 0.95, 0.82, 0.18],
                      rotate: [0, -4, 3, 0],
                    }}
                    transition={{
                      duration: 0.75,
                      ease: [0.42, 0, 0.18, 1],
                    }}
                    onAnimationComplete={() => handleComplete(ghost)}
                    style={{
                      width: ghost.width,
                      height: ghost.height,
                    }}
                    className="fixed top-0 left-0 flex items-center justify-center overflow-hidden rounded-2xl border-2 border-primary/70 bg-[#eeebe4] p-2 shadow-2xl shadow-black/30 dark:bg-[#d6dae2]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={ghost.imageUrl}
                      alt=""
                      className="h-full w-full object-contain mix-blend-multiply"
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>,
            document.body,
          )
        : null}
    </FlyToCartContext.Provider>
  );
}
