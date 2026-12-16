"use client";

import React, { useEffect, useRef, useState } from "react";
import type { LevelProps } from "@/lib/game/types";
import { Scene, sfx } from "./shared";
import { num } from "@/lib/game/utils";

/* ------------------------------------------------------------------ */
/* Level 533 — The Invisible Ruler («خط‌کش نامرئی»). DOCX:              */
/* «یک مربع را با دو خط به چهار قسمت مساوی تقسیم کن.»                  */
/* Solution: two perpendicular lines through the center.               */
/* Mechanic: Freehand Line Drawing (special). Trap Hall.               */
/* SCENE (rebuilt): trap hall with wainscot + checkered floor; a big   */
/* paper square sits on a wooden easel (330..570 x, 130..370 y) with a */
/* gold center dot; a friendly pencil buddy stands to the left.        */
/* INTERACTION: press inside the square and drag → live line preview;  */
/* on release the chord is clipped to the square and validated: it     */
/* must pass within 24px of the center. First valid line commits;      */
/* second must also be perpendicular (75°..105°) or both are cleared.  */
/* WIN: two valid perpendicular center lines → glow + confetti.        */
/* hintPulse: square frame until first line, then the center dot.      */
/* DIFFERS from every scratch/trace level before: freehand chords with */
/* geometric validation — new mechanism.                               */
/* ------------------------------------------------------------------ */

const pctX = (x: number) => (x / 900) * 96 + 2;
const pctY = (y: number) => (y / 460) * 82 + 2;
const CONFETTI_COLORS = ["#1B5E20", "#FFD154", "#F48FB1", "#7CB56B"];
const INK = "#3B2E5A";

const SQ = { x1: 330, y1: 130, x2: 570, y2: 370 };
const CX = (SQ.x1 + SQ.x2) / 2;
const CY = (SQ.y1 + SQ.y2) / 2;
const CENTER_TOL = 24;
const ANGLE_TOL = 15;
/* overlay padding around the square (scene units) */
const PAD = 40;
const U1 = SQ.x1 - PAD;
const U2 = SQ.x2 + PAD;
const V1 = SQ.y1 - PAD;
const V2 = SQ.y2 + PAD;

interface Chord {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

/* clip an infinite line through p1->p2 to the square, return chord */
function clipToSquare(a: { x: number; y: number }, b: { x: number; y: number }): Chord | null {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  if (len < 8) return null;
  const ux = dx / len;
  const uy = dy / len;
  let t0 = -1e9;
  let t1 = 1e9;
  const axis = (p: number, u: number, lo: number, hi: number) => {
    if (Math.abs(u) < 1e-9) {
      if (p < lo || p > hi) t0 = 1;
      return;
    }
    const ta = (lo - p) / u;
    const tb = (hi - p) / u;
    t0 = Math.max(t0, Math.min(ta, tb));
    t1 = Math.min(t1, Math.max(ta, tb));
  };
  axis(a.x, ux, SQ.x1, SQ.x2);
  axis(a.y, uy, SQ.y1, SQ.y2);
  if (t0 >= t1) return null;
  return { x1: a.x + ux * t0, y1: a.y + uy * t0, x2: a.x + ux * t1, y2: a.y + uy * t1 };
}

function distToSegment(px: number, py: number, c: Chord): number {
  const vx = c.x2 - c.x1;
  const vy = c.y2 - c.y1;
  const l2 = vx * vx + vy * vy;
  if (l2 === 0) return Math.hypot(px - c.x1, py - c.y1);
  let t = ((px - c.x1) * vx + (py - c.y1) * vy) / l2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (c.x1 + t * vx), py - (c.y1 + t * vy));
}

function lineAngle(c: Chord): number {
  let a = (Math.atan2(c.y2 - c.y1, c.x2 - c.x1) * 180) / Math.PI;
  if (a < 0) a += 180;
  return a;
}

export default function Level533({ lang, solved, onSolved, onMistake, onProgress, hintPulse }: LevelProps) {
  const fa = lang === "fa";
  const [lines, setLines] = useState<Chord[]>(() => (solved ? [{ x1: CX, y1: SQ.y1, x2: CX, y2: SQ.y2 }, { x1: SQ.x1, y1: CY, x2: SQ.x2, y2: CY }] : []));
  const [draft, setDraft] = useState<Chord | null>(null);
  const [celebrate, setCelebrate] = useState(() => solved);
  const [toast, setToast] = useState<{ fa: string; en: string } | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const lastWrongRef = useRef(0);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
  }, []);

  function wrong(msg: { fa: string; en: string }) {
    const now = Date.now();
    if (now - lastWrongRef.current < 600) return;
    lastWrongRef.current = now;
    sfx.fail();
    setToast(msg);
    timers.current.push(window.setTimeout(() => setToast(null), 2200));
    onMistake(msg);
  }

  function win() {
    setCelebrate(true);
    onProgress(1);
    sfx.unlock();
    sfx.whoosh();
    timers.current.push(window.setTimeout(() => sfx.chime(), 700));
    timers.current.push(window.setTimeout(() => sfx.fanfare(), 1050));
    timers.current.push(window.setTimeout(() => onSolved(), 2000));
  }

  /* exact scene-unit mapping from the overlay's live rect (both axes linear) */
  function toSvg(clientX: number, clientY: number) {
    const r = overlayRef.current?.getBoundingClientRect();
    if (!r) return { x: 0, y: 0 };
    return {
      x: U1 + ((clientX - r.left) / r.width) * (U2 - U1),
      y: V1 + ((clientY - r.top) / r.height) * (V2 - V1),
    };
  }

  function onDown(e: React.PointerEvent) {
    if (solved || celebrate || lines.length >= 2) return;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    const p = toSvg(e.clientX, e.clientY);
    setDraft({ x1: p.x, y1: p.y, x2: p.x, y2: p.y });
    sfx.tick();
  }

  function onMove(e: React.PointerEvent) {
    if (!draft) return;
    const p = toSvg(e.clientX, e.clientY);
    setDraft({ ...draft, x2: p.x, y2: p.y });
  }

  function commitLine(c: Chord) {
    const next = [...lines, c];
    if (next.length === 1) {
      setLines(next);
      sfx.pop();
      if (!solved) onProgress(0.5);
      return;
    }
    const diff = Math.abs(lineAngle(next[0]) - lineAngle(next[1]));
    const perp = Math.min(diff, 180 - diff);
    if (perp >= 90 - ANGLE_TOL && perp <= 90 + ANGLE_TOL) {
      setLines(next);
      sfx.pop();
      timers.current.push(window.setTimeout(() => win(), 500));
    } else {
      setLines([]);
      setDraft(null);
      wrong({
        fa: "",
        en: "The two lines must be perpendicular, like a + sign. Draw again!",
      });
    }
  }

  function onUp() {
    if (!draft) return;
    const c = clipToSquare({ x: draft.x1, y: draft.y1 }, { x: draft.x2, y: draft.y2 });
    setDraft(null);
    if (!c) return;
    const d = distToSegment(CX, CY, c);
    if (d <= CENTER_TOL) {
      commitLine(c);
    } else {
      wrong({
        fa: "", /* method-revealing message removed by request */
        en: "",
      });
    }
  }

  const frozen = solved || celebrate;
  const done = lines.length === 2;
  const hlSquare = hintPulse > 0 && !frozen && lines.length === 0;
  const hlDot = hintPulse > 0 && !frozen && lines.length === 1;

  return (
    <Scene bg="#E6F2E6">
      <style>{`
        @keyframes l533-hint { 0%,100% { filter: drop-shadow(0 0 3px rgba(255,209,84,.4)); } 50% { filter: drop-shadow(0 0 13px #FFD154); } }
        @keyframes l533-glow { 0%,100% { filter: drop-shadow(0 0 5px #7CB56B); } 50% { filter: drop-shadow(0 0 15px #7CB56B); } }
        @keyframes l533-sweep { 0% { stroke-dashoffset: 620; } 100% { stroke-dashoffset: 0; } }
        @keyframes l533-blink { 0%,100% { opacity: 1; } 50% { opacity: .55; } }
      `}</style>

      {/* trap hall: wainscot wall, checkered floor, framed posters */}
      <div className="absolute" style={{ left: "2%", right: "2%", top: "2%", bottom: "2%" }}>
        <svg viewBox="0 0 900 460" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
          <rect x="6" y="6" width="888" height="448" rx="30" fill="#E6F2E6" stroke={INK} strokeWidth="7" />
          {/* wall/wainscot split */}
          <rect x="10" y="330" width="880" height="10" rx="5" fill="#CFE6D2" stroke={INK} strokeWidth="2.5" />
          {/* checkered floor */}
          {Array.from({ length: 4 }, (_, r) =>
            Array.from({ length: 11 }, (_, c) => (
              <rect key={`chf${r}-${c}`} x={14 + c * 80} y={344 + r * 26} width="80" height="26" fill={(r + c) % 2 ? "#DCEBD9" : "#C4DCC0"} />
            ))
          )}
          <line x1="10" y1="342" x2="890" y2="342" stroke="#9CC4A0" strokeWidth="4" />
          {/* side posters */}
          <rect x="64" y="60" width="118" height="82" rx="10" fill="#FFFDF5" stroke={INK} strokeWidth="4" />
          <path d="M 84 122 L 122 78 L 158 122 Z" fill="#C4DCC0" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="140" cy="90" r="10" fill="#FFD154" stroke={INK} strokeWidth="2.5" />
          <rect x="716" y="60" width="118" height="82" rx="10" fill="#FFFDF5" stroke={INK} strokeWidth="4" />
          <path d="M 736 118 q 40 -50 78 0" fill="none" stroke="#B48FB1" strokeWidth="4" strokeLinecap="round" />
          <path d="M 752 132 q 22 -28 46 0" fill="none" stroke="#8FBF9A" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </div>

      {/* easel + paper square + lines */}
      <svg viewBox="0 0 900 460" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" style={{ zIndex: 14 }} aria-hidden>
        {/* easel legs behind the paper */}
        <path d="M 310 352 L 400 244 M 590 352 L 500 244" stroke="#8C5A2B" strokeWidth="9" strokeLinecap="round" />
        <path d="M 450 250 L 450 356" stroke="#8C5A2B" strokeWidth="9" strokeLinecap="round" />
        <rect
          x={SQ.x1}
          y={SQ.y1}
          width={SQ.x2 - SQ.x1}
          height={SQ.y2 - SQ.y1}
          rx="8"
          fill="#FFFDF5"
          stroke="#1B5E20"
          strokeWidth={hlSquare ? 9 : 6}
          style={hlSquare ? { animation: "l533-hint 1.1s ease-in-out" } : done ? { animation: "l533-glow 1.3s ease-in-out infinite" } : undefined}
        />
        {/* faint grid ticks */}
        {[0.25, 0.5, 0.75].map((t) => (
          <React.Fragment key={`t${t}`}>
            <line x1={SQ.x1 + (SQ.x2 - SQ.x1) * t} y1={SQ.y1} x2={SQ.x1 + (SQ.x2 - SQ.x1) * t} y2={SQ.y1 + 8} stroke="#B5CFB8" strokeWidth="2" />
            <line x1={SQ.x1 + (SQ.x2 - SQ.x1) * t} y1={SQ.y2} x2={SQ.x1 + (SQ.x2 - SQ.x1) * t} y2={SQ.y2 - 8} stroke="#B5CFB8" strokeWidth="2" />
          </React.Fragment>
        ))}
        {/* committed lines */}
        {lines.map((c, i) => (
          <line
            key={`ln${i}`}
            x1={c.x1}
            y1={c.y1}
            x2={c.x2}
            y2={c.y2}
            stroke={i === 0 ? "#C0392B" : "#1B5E20"}
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray="620"
            style={{ animation: "l533-sweep .5s ease both" }}
          />
        ))}
        {/* live draft */}
        {draft && <line x1={draft.x1} y1={draft.y1} x2={draft.x2} y2={draft.y2} stroke="#C9A227" strokeWidth="7" strokeLinecap="round" opacity="0.8" />}
        {/* center dot */}
        <circle cx={CX} cy={CY} r={hlDot ? 12 : 7} fill="#C9A227" stroke="#8a6d1a" strokeWidth="2.5" style={hlDot ? { animation: "l533-blink 1.1s ease-in-out infinite" } : undefined} />
      </svg>

      {/* pencil buddy (cheering on the left) */}
      <div className="pointer-events-none absolute" style={{ left: `${pctX(170)}%`, top: `${pctY(265)}%`, width: "11%", minWidth: 84, aspectRatio: "92 / 150", transform: "translate(-50%, -50%)", zIndex: 12 }} aria-hidden>
        <svg viewBox="0 0 92 150" className="block h-full w-full">
          {/* arms */}
          <path d="M 30 84 Q 12 92 10 106" stroke={INK} strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M 62 84 Q 80 92 82 106" stroke={INK} strokeWidth="6" fill="none" strokeLinecap="round" />
          {/* body */}
          <rect x="28" y="42" width="36" height="86" rx="10" fill="#F5B04C" stroke={INK} strokeWidth="4" />
          <line x1="28" y1="60" x2="64" y2="60" stroke="#D89A3E" strokeWidth="4" />
          {/* wooden tip */}
          <path d="M 34 42 L 58 42 L 46 18 Z" fill="#EBD9BC" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <path d="M 42 26 L 50 26 L 46 14 Z" fill={INK} />
          {/* eraser cap */}
          <rect x="30" y="126" width="32" height="16" rx="8" fill="#F48FB1" stroke={INK} strokeWidth="4" />
          {/* face */}
          <circle cx="40" cy="76" r="3" fill={INK} />
          <circle cx="54" cy="76" r="3" fill={INK} />
          <path d="M 41 88 Q 47 93 53 88" stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <circle cx="34" cy="84" r="3.4" fill="#F48FB1" opacity="0.7" />
          <circle cx="60" cy="84" r="3.4" fill="#F48FB1" opacity="0.7" />
          {/* feet */}
          <ellipse cx="38" cy="143" rx="9" ry="4.5" fill="#F5B04C" stroke={INK} strokeWidth="3" />
          <ellipse cx="56" cy="143" rx="9" ry="4.5" fill="#F5B04C" stroke={INK} strokeWidth="3" />
        </svg>
      </div>

      {/* drag overlay (exact pad around the square; mapping is linear on both axes) */}
      {!frozen && (
        <div
          ref={overlayRef}
          className="absolute"
          style={{ left: `${pctX(U1)}%`, top: `${pctY(V1)}%`, width: `${pctX(U2) - pctX(U1)}%`, height: `${pctY(V2) - pctY(V1)}%`, zIndex: 20, cursor: lines.length >= 2 ? "default" : "crosshair", touchAction: "none" }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          aria-label={fa ? "مربع را با کشیدن خط تقسیم کن" : "Drag lines across the square"}
          role="application"
        />
      )}

      {/* question chip */}
      <div className="pointer-events-none absolute" style={{ left: 0, right: 0, top: "6%", margin: "0 auto", width: "fit-content", zIndex: 16, whiteSpace: "nowrap" }} role="status">
        <span className="block rounded-full px-4 py-1.5 text-xs font-black" style={{ background: "#FFF8E1", border: "3px solid #1B5E20", color: "#1B5E20" }} dir={fa ? "rtl" : "ltr"}>
          {fa ? `با ${num(2, lang)} خط، مربع را به ${num(4, lang)} قسمت مساوی تقسیم کن!` : "Split the square into 4 equal parts with 2 lines!"}
        </span>
      </div>

      {/* lines counter */}
      <div className="pointer-events-none absolute" style={{ left: `${pctX(120)}%`, top: `${pctY(70)}%`, transform: "translate(-50%, -50%)", zIndex: 18, whiteSpace: "nowrap" }} role="status">
        <span className="block rounded-full px-3 py-1 text-xs font-black" style={{ background: "#FFFDF5", border: "3px solid #1B5E20", color: "#1B5E20" }} dir={fa ? "rtl" : "ltr"}>
          {fa ? `خط‌ها: ${num(lines.length, lang)}/${num(2, lang)}` : `Lines: ${lines.length}/2`}
        </span>
      </div>

      {/* toast bubble */}
      {toast && toast.fa && (
        <div className="pointer-events-none absolute z-40 px-4 py-1.5" style={{ left: 0, right: 0, top: "20%", margin: "0 auto", width: "fit-content", background: "#FFF8E1", border: "3px solid #E57373", borderRadius: 999, animation: "pop-in .35s ease both", whiteSpace: "nowrap" }} role="status">
          <span className="text-xs font-black text-[#BF360C]" dir={fa ? "rtl" : "ltr"}>
            {fa ? toast.fa : toast.en}
          </span>
        </div>
      )}

      {/* celebration */}
      {celebrate && (
        <>
          <div className="pointer-events-none absolute z-40 px-4 py-1.5" style={{ left: 0, right: 0, top: "2.5%", margin: "0 auto", width: "fit-content", background: "#FFD154", color: "#4E342E", border: "3px solid #C9A227", borderRadius: 999, animation: "pop-in .4s ease both", whiteSpace: "nowrap" }} role="status">
            <span className="text-sm font-black" dir={fa ? "rtl" : "ltr"}>
              {fa ? `${num(4, lang)} قسمت مساوی!` : "Four equal parts!"}
            </span>
          </div>
          {CONFETTI_COLORS.map((c, i) => (
            <svg key={`cf${i}`} viewBox="0 0 16 16" className="pointer-events-none absolute z-40 w-[3.2%]" style={{ left: `${16 + i * 20}%`, top: "9%", animation: `confetti-fall 1.5s ${i * 0.15}s ease-in forwards` }} aria-hidden>
              <path d="M 8 1 L 10 6 L 15 6.4 L 11.2 9.8 L 12.6 14.6 L 8 12 L 3.4 14.6 L 4.8 9.8 L 1 6.4 L 6 6 Z" fill={c} stroke="#C9A227" strokeWidth="1.4" />
            </svg>
          ))}
        </>
      )}
    </Scene>
  );
}
