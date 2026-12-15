"use client";
import confetti from "canvas-confetti";

/** Small ember/sun/green burst for shipping something. Skipped when the user prefers reduced motion. */
export function celebrate(origin?: { x: number; y: number }) {
  if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const colors = ["#FF6C40", "#F6C344", "#54D62C", "#71A3FF", "#EDEDEF"];
  const base = { particleCount: 60, spread: 70, startVelocity: 38, ticks: 140, scalar: 0.9, colors, disableForReducedMotion: true };
  confetti({ ...base, origin: origin ?? { x: 0.5, y: 0.6 } });
}

export function openCapture(preset = "") {
  window.dispatchEvent(new CustomEvent("tb:capture", { detail: { preset } }));
}
