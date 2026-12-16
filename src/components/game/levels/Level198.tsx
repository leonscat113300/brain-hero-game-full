"use client";

import { useEffect, useRef, useState } from "react";
import type { LevelProps } from "@/lib/game/types";
import { Scene, sfx } from "./shared";

/* ------------------------------------------------------------------ */
/* Level 198 — The Crumpled Paper. DOCX: کاغذ مچاله‌شده را به شکل اصلی  */
/* برگردان / Multi-touch. Progress 0..1 grows by RUBBING a finger      */
/* across the paper OR by spreading two fingers apart (real two-       */
/* pointer gesture). Creases fade, the jagged silhouette relaxes into  */
/* a flat sheet and Sayna's sun drawing appears at 100%.               */
/* ------------------------------------------------------------------ */

/** crumpled outline: 14 points around the sheet (percent coords) */
const CRUMPLED: Array<[number, number]> = [
  [8, 30], [16, 10], [34, 18], [52, 6], [70, 16], [90, 8], [95, 34],
  [86, 55], [94, 76], [72, 88], [50, 78], [30, 92], [10, 80], [4, 52],
];
/** flat outline at the same 14 anchors (relaxed sheet) */
const FLAT: Array<[number, number]> = [
  [4, 22], [12, 8], [50, 6], [88, 8], [96, 22], [97, 36], [96, 78],
  [88, 92], [50, 94], [12, 92], [4, 78], [3, 50], [3.5, 36], [3.5, 22],
];

const CREASES: Array<[number, number, number, number]> = [
  [10, 26, 44, 50], [44, 50, 82, 22], [44, 50, 30, 88], [60, 40, 90, 62],
  [24, 66, 70, 74], [70, 74, 88, 40], [50, 14, 60, 40],
];

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function outlinePoints(t: number): string {
  const pts = CRUMPLED.map(([cx, cy], i) => {
    const [fx, fy] = FLAT[i % FLAT.length];
    return { x: lerp(cx, fx, t), y: lerp(cy, fy, t) };
  });
  return pts.map((p) => `${p.x},${p.y}`).join(" ");
}

export default function Level198({ lang, solved, onSolved, onProgress, hintPulse }: LevelProps) {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const doneRef = useRef(false);
  const progRef = useRef(0);
  const fieldRef = useRef<HTMLDivElement | null>(null);
  const pointers = useRef<Map<number, { x: number; y: number }>>(new Map());
  const spreadBase = useRef<{ dist: number } | null>(null);
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const fa = lang === "fa";

  const bump = (amount: number) => {
    if (doneRef.current) return;
    const next = Math.min(1, progRef.current + amount);
    progRef.current = next;
    setProgress(next);
    if (next >= 1 && !doneRef.current) {
      doneRef.current = true;
      sfx.sparkle();
      onProgress(0.85);
      timers.current.push(setTimeout(() => sfx.chime(), 700));
      timers.current.push(setTimeout(() => sfx.fanfare(), 1250));
      timers.current.push(
        setTimeout(() => {
          onProgress(1);
          setDone(true);
          onSolved();
        }, 1950)
      );
    } else if (next >= 0.34 && next - amount < 0.34) {
      sfx.pop();
    } else if (next >= 0.67 && next - amount < 0.67) {
      sfx.tick();
    }
  };

  const onDown = (e: React.PointerEvent) => {
    if (solved || doneRef.current) return;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      spreadBase.current = { dist: Math.hypot(a.x - b.x, a.y - b.y) };
    }
    sfx.pop();
  };
  const onMove = (e: React.PointerEvent) => {
    if (solved || doneRef.current) return;
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointers.current.size >= 2 && spreadBase.current) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      const delta = dist - spreadBase.current.dist;
      spreadBase.current = { dist };
      if (delta > 0) bump(delta / 320); // spreading fingers apart smooths the paper
    } else {
      // single finger rub: accumulate path length
      const len = Math.hypot(e.clientX - prev.x, e.clientY - prev.y);
      if (len > 0) bump(len / 2600);
    }
  };
  const onUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) spreadBase.current = null;
  };

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const t = progress;
  const creaseOpacity = Math.max(0, 1 - t * 1.25);
  const drawingOpacity = Math.max(0, (t - 0.82) / 0.18);
  const scale = lerp(0.82, 1, t);
  const wobbleDeg = lerp(-5, 0, t);

  return (
    <Scene bg="linear-gradient(180deg,#DFF3F1 0%,#CBE6E1 100%)">
      {/* Sayna holding her breath next to the mess */}
      <div className="absolute" style={{ left: "5%", top: "8%", width: "16%" }} aria-hidden>
        <svg viewBox="0 0 90 135" className="block w-full">
          {/* ground shadow */}
          <ellipse cx="45" cy="129" rx="24" ry="4.5" fill="#3B2E5A" opacity="0.14" />
          {/* legs + shoes */}
          <path d="M36 102 L36 120 M54 102 L54 120" stroke="#3B2E5A" strokeWidth="7.5" strokeLinecap="round" />
          <path d="M36 102 L36 118 M54 102 L54 118" stroke="#FFD9B3" strokeWidth="4.4" strokeLinecap="round" />
          <ellipse cx="34.5" cy="123" rx="8" ry="4.6" fill="#FF6B81" stroke="#3B2E5A" strokeWidth="3" />
          <ellipse cx="55.5" cy="123" rx="8" ry="4.6" fill="#FF6B81" stroke="#3B2E5A" strokeWidth="3" />
          {/* neck */}
          <rect x="41" y="44" width="8" height="14" fill="#FFD9B3" />
          {/* dress */}
          <path d="M31 60 Q30 56 35 56 L55 56 Q60 56 59 60 L64 98 Q64 104 58 103 Q45 99 32 103 Q26 104 26 98 Z" fill="#E15A74" stroke="#3B2E5A" strokeWidth="4" strokeLinejoin="round" />
          <path d="M37 56 L45 64 L53 56 Z" fill="#FAFAFA" stroke="#3B2E5A" strokeWidth="2.6" strokeLinejoin="round" />
          {/* head */}
          <circle cx="45" cy="30" r="19" fill="#FFD9B3" stroke="#3B2E5A" strokeWidth="4.5" />
          {/* hair: purple cap + side strands + swirl */}
          <path d="M26 32 Q25 9 45 9 Q65 9 64 32 Q60 19 45 19 Q30 19 26 32 Z" fill="#4A2E88" stroke="#3B2E5A" strokeWidth="3" />
          <path d="M26 30 Q22 44 27 53 Q33 48 31 33 Z" fill="#4A2E88" stroke="#3B2E5A" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M64 30 Q68 44 63 53 Q57 48 59 33 Z" fill="#4A2E88" stroke="#3B2E5A" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M45 9 Q47 3 54 5" fill="none" stroke="#4A2E88" strokeWidth="3.2" strokeLinecap="round" />
          {/* face: worried brows, held-breath O mouth, blush */}
          <path d="M33 24 Q37 22 40 24 M50 24 Q53 22 57 24" fill="none" stroke="#3B2E5A" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="38" cy="31" r="3.4" fill="#3B2E5A" />
          <circle cx="52" cy="31" r="3.4" fill="#3B2E5A" />
          <circle cx="39.1" cy="29.9" r="1.2" fill="#FAFAFA" />
          <circle cx="53.1" cy="29.9" r="1.2" fill="#FAFAFA" />
          <ellipse cx="45" cy="41" rx="3.4" ry="4.4" fill="none" stroke="#3B2E5A" strokeWidth="2.6" />
          <circle cx="31" cy="38" r="3.4" fill="#FFB3BE" opacity="0.85" />
          <circle cx="59" cy="38" r="3.4" fill="#FFB3BE" opacity="0.85" />
          {/* arms: hand to cheek, other at her side */}
          <path d="M33 62 Q24 52 27 41" fill="none" stroke="#3B2E5A" strokeWidth="8" strokeLinecap="round" />
          <path d="M33 62 Q24 52 27 41" fill="none" stroke="#FFD9B3" strokeWidth="4.8" strokeLinecap="round" />
          <circle cx="27.5" cy="39" r="5" fill="#FFD9B3" stroke="#3B2E5A" strokeWidth="3" />
          <path d="M57 62 Q64 72 61 82" fill="none" stroke="#3B2E5A" strokeWidth="8" strokeLinecap="round" />
          <path d="M57 62 Q64 72 61 82" fill="none" stroke="#FFD9B3" strokeWidth="4.8" strokeLinecap="round" />
          <circle cx="61" cy="84" r="5" fill="#FFD9B3" stroke="#3B2E5A" strokeWidth="3" />
        </svg>
      </div>

      {/* the paper field */}
      <div
        ref={fieldRef}
        role="application"
        aria-label={fa ? "" : ""}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        className="absolute cursor-grab"
        style={{
          left: "50%",
          top: "46%",
          width: "62%",
          aspectRatio: "1 / 0.82",
          transform: `translate(-50%, -50%) rotate(${wobbleDeg}deg) scale(${scale})`,
          touchAction: "none",
          filter: hintPulse > 0 && !solved ? "drop-shadow(0 0 14px #FFD154)" : undefined,
        }}
      >
        <svg viewBox="0 0 100 100" className="block w-full" aria-hidden style={{ filter: "drop-shadow(0 6px 8px rgba(59,46,90,0.25))" }}>
          {/* the sheet itself */}
          <polygon points={outlinePoints(t)} fill="#FAFAFA" stroke="#3B2E5A" strokeWidth="2.8" strokeLinejoin="round" opacity={t < 1 ? 0.97 : 1} />
          {/* creases fade out */}
          <g opacity={creaseOpacity * 0.8}>
            {CREASES.map(([x1, y1, x2, y2], i) => (
              <path key={i} d={`M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + 4} ${x2} ${y2}`} fill="none" stroke="#B9B3C9" strokeWidth="2.4" strokeLinecap="round" />
            ))}
            <ellipse cx="34" cy="34" rx="9" ry="6" fill="#C9C3D8" opacity="0.5" />
            <ellipse cx="68" cy="66" rx="10" ry="7" fill="#C9C3D8" opacity="0.5" />
          </g>
          {/* hidden drawing revealed on top as it flattens */}
          <g opacity={drawingOpacity}>
            <circle cx="50" cy="46" r="22" fill="#FFD154" stroke="#3B2E5A" strokeWidth="2.6" />
            {Array.from({ length: 8 }).map((_, i) => {
              const ang = (i * Math.PI) / 4;
              const x1 = 50 + Math.cos(ang) * 26;
              const y1 = 46 + Math.sin(ang) * 26;
              const x2 = 50 + Math.cos(ang) * 34;
              const y2 = 46 + Math.sin(ang) * 34;
              return <path key={i} d={`M${x1} ${y1} L${x2} ${y2}`} stroke="#FFB300" strokeWidth="3" strokeLinecap="round" />;
            })}
            <circle cx="43" cy="42" r="2.6" fill="#3B2E5A" />
            <circle cx="57" cy="42" r="2.6" fill="#3B2E5A" />
            <path d="M44 52 Q50 57 56 52" fill="none" stroke="#3B2E5A" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M14 88 Q30 78 50 86 Q70 78 86 88" fill="none" stroke="#66BB6A" strokeWidth="3.4" strokeLinecap="round" />
          </g>
        </svg>
        {/* progress meter */}
        <div className="absolute inset-x-0 flex justify-center" style={{ bottom: "-14%" }} aria-hidden>
          <div className="h-3 w-3/5 rounded-full" style={{ background: "#E4DEF2", border: "2.5px solid #3B2E5A" }}>
            <div className="h-full rounded-full transition-all duration-200" style={{ width: `${t * 100}%`, background: "linear-gradient(90deg,#1EC8CF,#8BC34A)" }} />
          </div>
        </div>
      </div>

      {/* hint chip */}

      {/* celebration */}
      {done && (
        <>
          <div
            className="pointer-events-none absolute z-40 w-fit px-4 py-1.5"
            style={{ left: "50%", top: "12%", transform: "translateX(-50%)", background: "#4CAF50", color: "#fff", border: "3px solid #3B2E5A", borderRadius: 999, animation: "pop-in .4s ease both", whiteSpace: "nowrap" }}
            role="status"
          >
            <span className="text-sm font-black">{fa ? "کاغذ صاف شد؛ نقاشی آفتاب!" : "All smooth — a sunny drawing!"}</span>
          </div>
          {[0, 1, 2, 3].map((i) => (
            <svg key={i} viewBox="0 0 16 16" className="pointer-events-none absolute z-40 w-[3.4%]" style={{ left: `${20 + i * 20}%`, top: "16%", animation: `confetti-fall 1.5s ${i * 0.15}s ease-in forwards` }} aria-hidden>
              <rect x="2" y="2" width="10" height="10" rx="3" fill={["#FFD154", "#FF6B81", "#1EC8CF", "#8BC34A"][i]} stroke="#3B2E5A" strokeWidth="1.6" />
            </svg>
          ))}
        </>
      )}
    </Scene>
  );
}
