"use client";

import { useEffect, useRef } from "react";

export type Frame = {
  /** Window height in CSS pixels. */
  vh: number;
  /** Window width in CSS pixels. */
  vw: number;
  /** True when the visitor asked for reduced motion: show finished states. */
  still: boolean;
};

type Subscriber = (frame: Frame) => void;

/*
 * One shared, passive scroll and resize listener for the whole page.
 * Work is batched into a single requestAnimationFrame per frame and fanned
 * out to every subscriber.
 */
const subscribers = new Set<Subscriber>();
let raf = 0;
let motion: MediaQueryList | null = null;

function run() {
  raf = 0;
  const frame: Frame = {
    vh: window.innerHeight,
    vw: window.innerWidth,
    still: motion?.matches ?? false,
  };
  subscribers.forEach((fn) => fn(frame));
}

function schedule() {
  if (!raf) raf = requestAnimationFrame(run);
}

function start() {
  motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  motion.addEventListener("change", schedule);
}

function stop() {
  window.removeEventListener("scroll", schedule);
  window.removeEventListener("resize", schedule);
  motion?.removeEventListener("change", schedule);
  cancelAnimationFrame(raf);
  raf = 0;
}

export function subscribeFrame(fn: Subscriber): () => void {
  if (subscribers.size === 0) start();
  subscribers.add(fn);
  schedule();
  return () => {
    subscribers.delete(fn);
    if (subscribers.size === 0) stop();
  };
}

/** Runs `fn` on every scroll or resize frame, through the shared listener. */
export function useScrollFrame(fn: Subscriber) {
  const ref = useRef(fn);
  useEffect(() => {
    ref.current = fn;
  });
  useEffect(() => subscribeFrame((frame) => ref.current(frame)), []);
}

export function clamp01(n: number): number {
  return n < 0 ? 0 : n > 1 ? 1 : n;
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
