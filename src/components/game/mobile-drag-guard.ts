"use client";

/* ------------------------------------------------------------------ */
/* Mobile drag guard — systemic fix for touch dragging on Android      */
/* WebViews. Installed once on the gameplay scene container.           */
/*                                                                     */
/* Why: dozens of levels attach pointer handlers WITHOUT calling       */
/* setPointerCapture. With a finger (unlike a mouse) the contact area  */
/* is big and slides off the small hit element constantly, so the      */
/* pointermove/up stream stops hitting the element and the object      */
/* simply stops following the finger ("درگ کار نمی کند" on mobile).    */
/*                                                                     */
/* Fix: implicit pointer capture — a capture-phase listener grabs the  */
/* pointer for the pointerdown target. Levels that capture on their    */
/* own element keep working (their later call wins), levels that       */
/* capture elsewhere keep their intent (last call wins), and levels    */
/* that never captured now keep the gesture alive. If setPointerCapture*/
/* is unavailable/throws on a given WebView, we fall back to replaying */
/* the events onto the original target so React handlers still fire.   */
/* ------------------------------------------------------------------ */

/* Hundreds of level components call `el.setPointerCapture(e.pointerId)`
   bare — no try/catch. On real phones this THROWS whenever the pointer
   is already released or unknown to the WebView (fast taps, stale ids,
   replayed events), killing the interaction mid-gesture with
   NotFoundError. We make the primitive itself safe once, app-wide. */
type CaptureFn = (pointerId: number) => void;
let capturePatched = false;
export function patchPointerCapturePrimitives() {
  if (capturePatched || typeof window === "undefined") return;
  capturePatched = true;
  const proto = Element.prototype as {
    setPointerCapture?: CaptureFn;
    releasePointerCapture?: CaptureFn;
    __safeSetPointerCapture?: CaptureFn;
    __safeReleasePointerCapture?: CaptureFn;
  };
  if (!proto.__safeSetPointerCapture) {
    const origSet = proto.setPointerCapture;
    const origRelease = proto.releasePointerCapture;
    proto.__safeSetPointerCapture = function (pointerId: number) {
      try {
        origSet?.call(this, pointerId);
      } catch {
        /* no active pointer with that id — harmless, keep the gesture alive */
      }
    };
    proto.__safeReleasePointerCapture = function (pointerId: number) {
      try {
        origRelease?.call(this, pointerId);
      } catch {
        /* already released */
      }
    };
    /* install the safe versions globally */
    Object.defineProperty(proto, "setPointerCapture", {
      value: proto.__safeSetPointerCapture,
      writable: true,
      configurable: true,
    });
    Object.defineProperty(proto, "releasePointerCapture", {
      value: proto.__safeReleasePointerCapture,
      writable: true,
      configurable: true,
    });
  }
}

/* patch immediately at module load so every level is covered */
patchPointerCapturePrimitives();

export function installMobileDragGuard(root: HTMLElement): () => void {
  const down = new Map<number, { el: Element; needReplay: boolean }>();

  const onDown = (e: PointerEvent) => {
    const el = e.target instanceof Element ? e.target : null;
    if (!el) return;
    let needReplay = false;
    try {
      el.setPointerCapture?.(e.pointerId);
      /* verify the capture actually stuck (some old WebViews no-op it) */
      if (typeof el.hasPointerCapture === "function" && !el.hasPointerCapture(e.pointerId)) {
        needReplay = true;
      }
    } catch {
      needReplay = true;
    }
    down.set(e.pointerId, { el, needReplay });
  };

  const mk = (type: string, e: PointerEvent) =>
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      composed: true,
      clientX: e.clientX,
      clientY: e.clientY,
      screenX: e.screenX,
      screenY: e.screenY,
      pointerId: e.pointerId,
      pointerType: e.pointerType,
      isPrimary: e.isPrimary,
      button: e.button,
      buttons: e.buttons,
      pressure: e.pressure,
    });

  const handle = (e: PointerEvent) => {
    const rec = down.get(e.pointerId);
    if (!rec) return;
    if (rec.needReplay) {
      if (e.target !== rec.el) {
        /* capture unavailable on this WebView — replay onto the element the
           gesture started on so its pointer handlers keep receiving events */
        try {
          rec.el.dispatchEvent(mk(e.type, e));
        } catch {
          /* element went away mid-gesture */
        }
      }
    }
    if (e.type === "pointercancel") {
      /* many levels (hold buttons, custom drags) have no onPointerCancel
         handler at all — after a system cancel the real event stream stops
         and their gesture would stay stuck forever. Synthesize the pointerup
         they DO listen for. Levels using the shared bind ignore it (already
         finished by their cancel handler; finish() is idempotent). */
      try {
        rec.el.dispatchEvent(mk("pointerup", e));
      } catch {
        /* ignore */
      }
    }
    if (e.type !== "pointermove") down.delete(e.pointerId);
  };

  /* long-press must never pop the text-selection / context menu mid-drag */
  const noCtx = (e: Event) => e.preventDefault();

  root.addEventListener("pointerdown", onDown, { capture: true });
  window.addEventListener("pointermove", handle, { passive: true });
  window.addEventListener("pointerup", handle);
  window.addEventListener("pointercancel", handle);
  root.addEventListener("contextmenu", noCtx);

  return () => {
    root.removeEventListener("pointerdown", onDown, { capture: true } as EventListenerOptions);
    window.removeEventListener("pointermove", handle);
    window.removeEventListener("pointerup", handle);
    window.removeEventListener("pointercancel", handle);
    root.removeEventListener("contextmenu", noCtx);
    down.clear();
  };
}
