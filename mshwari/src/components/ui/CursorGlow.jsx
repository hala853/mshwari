import { useEffect, useRef } from "react";

// مؤشر واضح للكمبيوتر: هالة بنفسجية كبيرة، حلقة متحركة ونقطة ليمونية تتبع الفأرة.
export default function CursorGlow() {
  const glowRef = useRef(null);
  const ringRef = useRef(null);
  const dotRef = useRef(null);

  useEffect(() => {
    const finePointer = window.matchMedia?.("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reducedMotion) return;

    let frame = 0;
    let moveTimer = 0;
    let x = -100;
    let y = -100;
    const move = (event) => {
      x = event.clientX;
      y = event.clientY;
      [glowRef, ringRef, dotRef].forEach((ref) => ref.current?.classList.add("is-visible"));
      ringRef.current?.classList.add("is-moving");
      window.clearTimeout(moveTimer);
      moveTimer = window.setTimeout(() => ringRef.current?.classList.remove("is-moving"), 180);
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        if (glowRef.current) glowRef.current.style.transform = `translate3d(${x - 115}px, ${y - 115}px, 0)`;
        if (ringRef.current) ringRef.current.style.transform = `translate3d(${x - 22}px, ${y - 22}px, 0)`;
        if (dotRef.current) dotRef.current.style.transform = `translate3d(${x - 6}px, ${y - 6}px, 0)`;
        frame = 0;
      });
    };
    const leave = () => [glowRef, ringRef, dotRef].forEach((ref) => ref.current?.classList.remove("is-visible"));
    const down = () => ringRef.current?.classList.add("is-clicking");
    const up = () => ringRef.current?.classList.remove("is-clicking");
    const over = (event) => {
      if (event.target.closest?.("a, button, [role='button'], input, select, textarea")) ringRef.current?.classList.add("is-hovering");
      else ringRef.current?.classList.remove("is-hovering");
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerleave", leave);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointerover", over);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointerover", over);
      window.clearTimeout(moveTimer);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return <>
    <div ref={glowRef} aria-hidden="true" className="cursor-glow" />
    <div ref={ringRef} aria-hidden="true" className="cursor-ring" />
    <div ref={dotRef} aria-hidden="true" className="cursor-dot" />
  </>;
}
