"use client";

import { useRef, type ReactNode } from "react";

/**
 * Makes the server-rendered 3D box (OfficeBoxStatic) turnable: a sideways drag with finger or mouse spins it all the
 * way round, it keeps some momentum when let go and then turns back to its front. Vertical swipes still scroll the
 * page (touch-action: pan-y on the stage). Only the transform of .kbox-tilt changes, so the faces stay sharp.
 */
export default function BoxSpinner({ children, hint }: { children: ReactNode; hint: string }) {
  const root = useRef<HTMLDivElement>(null);
  const state = useRef({ angle: 0, start: 0, x: 0, id: -1, captured: false, vel: 0, lastX: 0, lastT: 0, frame: 0 });

  const tilt = () => root.current?.querySelector<HTMLElement>(".kbox-tilt") ?? null;
  const apply = () => {
    const el = tilt();
    if (el) el.style.transform = `rotateY(${state.current.angle}deg)`;
  };

  // Momentum, then back to the nearest full turn (the front).
  const settle = () => {
    const s = state.current;
    cancelAnimationFrame(s.frame);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) s.vel = 0;
    const step = () => {
      if (Math.abs(s.vel) > 0.6) {
        s.angle += s.vel;
        s.vel *= 0.94;
      } else {
        const target = Math.round(s.angle / 360) * 360;
        const d = target - s.angle;
        if (Math.abs(d) < 0.2) {
          s.angle = 0;
          apply();
          return;
        }
        s.angle += still ? d : d * 0.09;
      }
      apply();
      s.frame = requestAnimationFrame(step);
    };
    s.frame = requestAnimationFrame(step);
  };

  return (
    <div className="flex flex-col items-center">
      <div
        ref={root}
        className="cursor-grab active:cursor-grabbing [&_.kbox-stage]:!cursor-[inherit]"
        onPointerDown={(e) => {
          const s = state.current;
          cancelAnimationFrame(s.frame);
          Object.assign(s, { id: e.pointerId, x: e.clientX, start: s.angle, captured: false, vel: 0, lastX: e.clientX, lastT: e.timeStamp });
        }}
        onPointerMove={(e) => {
          const s = state.current;
          if (s.id !== e.pointerId) return;
          const dx = e.clientX - s.x;
          // A clear sideways move turns the box and keeps the pointer; small moves stay taps and scrolls.
          if (!s.captured && Math.abs(dx) > 6) {
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {
              // The pointer is already gone (lifted between events): turning works without capture too.
            }
            s.captured = true;
          }
          if (!s.captured) return;
          s.angle = s.start + dx * 0.7;
          // Degrees per frame, capped: a flick gives a turn or two, not a spinning top.
          const dt = Math.max(8, e.timeStamp - s.lastT);
          s.vel = Math.max(-14, Math.min(14, ((e.clientX - s.lastX) * 0.7 * 16) / dt));
          s.lastX = e.clientX;
          s.lastT = e.timeStamp;
          apply();
        }}
        onPointerUp={(e) => {
          const s = state.current;
          if (s.id !== e.pointerId) return;
          s.id = -1;
          if (s.captured) settle();
        }}
        onPointerCancel={() => {
          state.current.id = -1;
          settle();
        }}
      >
        {children}
      </div>
      <p aria-hidden className="hud mt-8 flex items-center gap-2 !text-white/55">
        <span className="text-[13px]">↔</span>
        {hint}
      </p>
    </div>
  );
}
