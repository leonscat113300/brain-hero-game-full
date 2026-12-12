"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { sfx } from "@/lib/game/audio";

/* ------------------------------------------------------------------ */
/* Drag helper: pointer based, works for touch + mouse.               */
/* ------------------------------------------------------------------ */
export interface DragState {
  x: number;
  y: number;
  dragging: boolean;
  everMoved: boolean;
}

const IDLE: DragState = { x: 0, y: 0, dragging: false, everMoved: false };

export function useDragMove(onEnd?: (d: DragState, api: { reset: () => void; setPos: (x: number, y: number) => void }) => void) {
  const [state, setState] = useState<DragState>(IDLE);
  const posRef = useRef<DragState>(IDLE);
  const start = useRef({ px: 0, py: 0, bx: 0, by: 0 });
  /* the pointerId that owns the current gesture — a second finger must never
     hijack an ongoing drag (classic mobile bug: object jumps/teleports) */
  const activeId = useRef<number | null>(null);
  const cbRef = useRef(onEnd);
  useEffect(() => {
    cbRef.current = onEnd;
  });

  const commit = useCallback(() => setState({ ...posRef.current }), []);

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      /* ignore extra fingers while a drag is already running */
      if (activeId.current !== null && e.pointerId !== activeId.current) return;
      activeId.current = e.pointerId;
      /* capture on the element that carries the handlers (stable across
         re-renders, unlike e.target which may be a transient child) */
      try {
        (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
      } catch {
        /* some WebViews throw if the pointer was already released — the
           global mobile drag guard still keeps the gesture alive */
      }
      start.current = { px: e.clientX, py: e.clientY, bx: posRef.current.x, by: posRef.current.y };
      posRef.current = { ...posRef.current, dragging: true };
      commit();
    },
    [commit]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!posRef.current.dragging) return;
      if (activeId.current !== null && e.pointerId !== activeId.current) return;
      posRef.current = {
        ...posRef.current,
        x: start.current.bx + (e.clientX - start.current.px),
        y: start.current.by + (e.clientY - start.current.py),
        everMoved: true,
      };
      commit();
    },
    [commit]
  );

  const reset = useCallback(() => {
    posRef.current = { ...IDLE };
    activeId.current = null;
    commit();
  }, [commit]);

  const setPos = useCallback(
    (x: number, y: number) => {
      posRef.current = { ...posRef.current, x, y, everMoved: true };
      commit();
    },
    [commit]
  );

  const finish = useCallback(
    (fire: boolean) => {
      if (!posRef.current.dragging) return;
      posRef.current = { ...posRef.current, dragging: false };
      activeId.current = null;
      commit();
      if (fire) cbRef.current?.({ ...posRef.current }, { reset, setPos });
    },
    [commit, reset, setPos]
  );

  const onPointerUp = useCallback(() => finish(true), [finish]);
  const onPointerCancel = useCallback(() => finish(false), [finish]);

  /* Safety net for odd mobile WebViews where pointer capture is lost mid-gesture
     (element unmount, renderer hiccup): window-level move/up/cancel keep the
     drag going and always release the dragging state. */
  const winMove = useCallback(
    (e: PointerEvent) => {
      if (!posRef.current.dragging) return;
      if (activeId.current !== null && e.pointerId !== activeId.current) return;
      posRef.current = {
        ...posRef.current,
        x: start.current.bx + (e.clientX - start.current.px),
        y: start.current.by + (e.clientY - start.current.py),
        everMoved: true,
      };
      commit();
    },
    [commit]
  );
  useEffect(() => {
    if (!state.dragging) return;
    const end = () => finish(false);
    window.addEventListener("pointermove", winMove, { passive: true });
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    return () => {
      window.removeEventListener("pointermove", winMove);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
    };
  }, [state.dragging, winMove, finish]);

  const bind = {
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
    style: { touchAction: "none" as const },
  };

  return { ...state, bind, reset, setPos };
}

/** true if the center of dragged element ended inside target rect (with padding).
 *  Accepts either refs or live elements. */
export type ElOrRef = React.RefObject<HTMLElement | null> | HTMLElement | null;

function elRect(x: ElOrRef): DOMRect | null {
  const el = x && typeof x === "object" && "current" in x ? x.current : (x as HTMLElement | null);
  return el?.getBoundingClientRect() ?? null;
}

export function overElement(dragRef: ElOrRef, targetRef: ElOrRef, pad = 10): boolean {
  const a = elRect(dragRef);
  const b = elRect(targetRef);
  if (!a || !b) return false;
  const cx = a.left + a.width / 2;
  const cy = a.top + a.height / 2;
  return cx >= b.left - pad && cx <= b.right + pad && cy >= b.top - pad && cy <= b.bottom + pad;
}

/* ------------------------------------------------------------------ */
/* Shake helper: real devicemotion + desktop fallback button.         */
/* ------------------------------------------------------------------ */
export function useShake(onShake: () => void, enabled: boolean) {
  const [energy, setEnergy] = useState(0);
  const [motionReady, setMotionReady] = useState(false);
  const cbRef = useRef(onShake);
  useEffect(() => {
    cbRef.current = onShake;
  });
  const last = useRef(0);

  useEffect(() => {
    if (!enabled) return;
    const handler = (e: DeviceMotionEvent) => {
      const acc = e.accelerationIncludingGravity;
      if (!acc) return;
      const mag = Math.sqrt((acc.x ?? 0) ** 2 + (acc.y ?? 0) ** 2 + (acc.z ?? 0) ** 2);
      if (mag > 18) {
        const now = Date.now();
        if (now - last.current > 250) {
          last.current = now;
          setEnergy((v) => v + 1);
          cbRef.current();
        }
      }
    };
    window.addEventListener("devicemotion", handler);
    return () => window.removeEventListener("devicemotion", handler);
  }, [enabled]);

  /** desktop fallback: button taps count as shakes */
  const nudge = useCallback(() => {
    setEnergy((v) => v + 1);
    cbRef.current();
  }, []);

  /** iOS 13+ permission request, call from a user gesture */
  const requestPermission = useCallback(async () => {
    const DM =
      typeof window !== "undefined"
        ? (window.DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> } | undefined)
        : undefined;
    try {
      if (DM && typeof DM.requestPermission === "function") {
        const res = await DM.requestPermission();
        setMotionReady(res === "granted");
        return res === "granted";
      }
      setMotionReady(true);
      return true;
    } catch {
      return false;
    }
  }, []);

  return { energy, nudge, motionReady, requestPermission };
}

/* ------------------------------------------------------------------ */
/* Visual helpers                                                     */
/* ------------------------------------------------------------------ */

/** Wrapper that pulses (hint highlight) when active. */
export function Pulse({
  active,
  children,
  color = "#FFD154",
  className = "",
}: {
  active: boolean;
  children: React.ReactNode;
  color?: string;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      {children}
      {active && (
        <div
          className="pointer-events-none absolute -inset-2 animate-pulse-ring"
          style={{ border: `4px dashed ${color}`, borderRadius: "inherit" }}
        />
      )}
    </div>
  );
}

/** Scene container: rounded play field all levels render inside. */
export function Scene({ children, className = "", bg }: { children: React.ReactNode; className?: string; bg?: string }) {
  return <div className={`relative h-full w-full overflow-hidden select-none ${className}`} style={{ background: bg }}>{children}</div>;
}

export { sfx };
