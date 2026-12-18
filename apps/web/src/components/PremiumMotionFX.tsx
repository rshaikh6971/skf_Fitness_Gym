"use client";

import { useEffect } from "react";

export default function PremiumMotionFX() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".premium-home");
    if (!root || !window.matchMedia("(pointer: fine)").matches) return;

    let frame = 0;
    const handlePointerMove = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bounds = root.getBoundingClientRect();
        root.style.setProperty("--light-x", String(event.clientX - bounds.left) + "px");
        root.style.setProperty("--light-y", String(event.clientY - bounds.top) + "px");
      });
    };

    root.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      root.removeEventListener("pointermove", handlePointerMove);
    };
  }, []);

  return null;
}
