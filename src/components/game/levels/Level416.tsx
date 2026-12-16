"use client";

import React, { useEffect, useRef, useState } from "react";
import type { LevelProps } from "@/lib/game/types";
import { Scene, sfx, useDragMove, overElement, Pulse } from "./shared";

/* ------------------------------------------------------------------ */
/* Level 416 — The Rooftop Escape («فرار از سقف»). DOCX:                */
/* «دزد از روی سقف فرار کرده است؛ مسیرش را پیدا کن.» — «نردبان را به   */
/* پنجرهٔ طبقهٔ بالا وصل کن؛ رد کفش‌ها تا دریچهٔ سقف راه را نشان        */
/* می‌دهد.»                                                            */
/* Mechanic: Ladder Snap Footprint Trail (medium). Night exterior:     */
/* starry gradient sky + complete cratered crescent moon; brick        */
/* building wall x25-610 (y100-372) with two dark lower windows;       */
/* parapet roof edge y≈88-104 running right, flat roof band x610-875   */
/* with a little chimney; glowing upper-floor window (250,140, frame   */
/* 206-294, y104-180) with faint light spill + flower box; ground      */
/* grass strip y≈380 with tufts and flowers; square roof HATCH at      */
/* (700,96) slightly ajar (lid rotate -24°, cute face). The wooden     */
/* LADDER lies horizontally on the ground — an HTML draggable rendered */
/* flat (art drawn lying: rails y4/y36, start center 430,418).          */
/* INTERACTION: drag the ladder (useDragMove); on release              */
/* overElement(ladderRef, windowTargetRef, 40) → ladder snaps UPRIGHT  */
/* below the upper window (static render at 256,272), sfx.pop, state   */
/* ladderPlaced, onProgress 0.4; miss → silent fallback to the ground. */
/* Once placed: 6 boot prints pop in one-by-one along the roof arc     */
/* (288,88)→(666,90), 160ms stagger, sfx.tick each, onProgress 0.7     */
/* after the last. Then TAP the HATCH → lid flips open with a warm     */
/* light beam + the prints glow gold; sfx.sparkle + fanfare, onSolved  */
/* ~1.5s (onProgress 1). Tapping the hatch before placed → rate-       */
/* limited onMistake «بدون نردبان نمی‌شود خود را به سقف رساند!» +      */
/* hatch wiggle. hintPulse → ladder before placed, hatch after prints. */
/* FULL VISUAL REBUILD: richer night scene — gradient sky, more stars, */
/* cratered moon, brick texture, chimney, flower box, fuller grass.    */
/* KEY SVG COORDS: ladder start (430,418), window target (250,140) pad */
/* 40, placed ladder (256,272), prints (288/368/448/528/604/666,       */
/* y≈76-90), hatch (700,96), hatch tap (700,92).                       */
/* DIFFERS from L405/L415: drag must OVERLAP a zone to snap the prop   */
/* into a new pose, which then spawns a timed evidence trail.          */
/* ------------------------------------------------------------------ */

const pctX = (x: number) => (x / 900) * 96 + 2;
const pctY = (y: number) => (y / 460) * 82 + 2;

const LADDER_START = { x: 430, y: 418 };
const WINDOW_TARGET = { x: 250, y: 140 };
const LADDER_PLACED = { x: 256, y: 272 };
const HATCH = { x: 700, y: 92 };
const PRINTS = [
  { x: 288, y: 86, f: false },
  { x: 368, y: 80, f: true },
  { x: 448, y: 76, f: false },
  { x: 528, y: 79, f: true },
  { x: 604, y: 84, f: false },
  { x: 666, y: 90, f: true },
];
const SPARKS = [
  { x: 650, y: 60, d: 0 },
  { x: 755, y: 66, d: 0.1 },
  { x: 700, y: 30, d: 0.2 },
  { x: 640, y: 112, d: 0.3 },
  { x: 760, y: 112, d: 0.4 },
];
const RUNGS = [22, 50, 78, 106, 134, 162, 188];
const CONFETTI_COLORS = ["#FFD154", "#F48FB1", "#8D6E63", "#7CB56B"];

function LadderArt({ vertical }: { vertical: boolean }) {
  if (vertical) {
    return (
      <svg viewBox="0 0 44 210" className="block h-full w-full" aria-hidden>
        <rect x="4" y="2" width="8" height="206" rx="4" fill="#8D6E63" stroke="#5D4037" strokeWidth="2.5" />
        <rect x="32" y="2" width="8" height="206" rx="4" fill="#8D6E63" stroke="#5D4037" strokeWidth="2.5" />
        {RUNGS.map((r) => (
          <rect key={r} x="10" y={r} width="24" height="7" rx="3.4" fill="#A98274" stroke="#5D4037" strokeWidth="2" />
        ))}
        <circle cx="15" cy="13" r="2.2" fill="#4E342E" />
        <circle cx="29" cy="13" r="2.2" fill="#4E342E" />
        <path d="M 17 18 Q 22 22 27 18" stroke="#4E342E" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 210 44" className="block h-full w-full" preserveAspectRatio="none" aria-hidden>
      <rect x="2" y="4" width="206" height="8" rx="4" fill="#8D6E63" stroke="#5D4037" strokeWidth="2.5" />
      <rect x="2" y="32" width="206" height="8" rx="4" fill="#8D6E63" stroke="#5D4037" strokeWidth="2.5" />
      {RUNGS.map((r) => (
        <rect key={r} x={r} y="10" width="7" height="24" rx="3.4" fill="#A98274" stroke="#5D4037" strokeWidth="2" />
      ))}
      {/* sleepy face on the left end (the ladder is lying down) */}
      <circle cx="14" cy="15" r="2.2" fill="#4E342E" />
      <circle cx="14" cy="29" r="2.2" fill="#4E342E" />
      <path d="M 10 21 Q 14 24 18 21" stroke="#4E342E" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export default function Level416({ lang, solved, onSolved, onMistake, onProgress, hintPulse }: LevelProps) {
  const [placed, setPlaced] = useState(false);
  const [printCount, setPrintCount] = useState(0);
  const [hatchOpen, setHatchOpen] = useState(false);
  const [printsGlow, setPrintsGlow] = useState(false);
  const [wiggleHatch, setWiggleHatch] = useState(false);
  const [done, setDone] = useState(false);
  const ladderRef = useRef<HTMLButtonElement | null>(null);
  const winTargetRef = useRef<HTMLDivElement | null>(null);
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const doneRef = useRef(false);
  const lastWrongRef = useRef(0);
  const fa = lang === "fa";

  useEffect(() => () => { timers.current.forEach(clearTimeout); }, []);

  const ladderDrag = useDragMove((d, api) => {
    if (solved || doneRef.current || placed) {
      api.reset();
      return;
    }
    api.reset();
    const ladder = ladderRef.current;
    if (ladder && overElement(ladder, winTargetRef, 40)) {
      /* snapped upright against the upper window */
      setPlaced(true);
      sfx.pop();
      onProgress(0.4);
      for (let i = 0; i < PRINTS.length; i++) {
        timers.current.push(
          setTimeout(() => {
            setPrintCount(i + 1);
            sfx.tick();
            if (i === PRINTS.length - 1) onProgress(0.7);
          }, 350 + i * 160)
        );
      }
    }
    /* dropped anywhere else: silent fallback to the ground */
  });

  function tapHatch() {
    if (solved || doneRef.current) return;
    if (!placed) {
      const now = Date.now();
      if (now - lastWrongRef.current < 1300) return;
      lastWrongRef.current = now;
      sfx.fail();
      setWiggleHatch(true);
      timers.current.push(setTimeout(() => setWiggleHatch(false), 600));
      onMistake({
        fa: "بدون نردبان نمی‌شود خود را به سقف رساند!",
        en: "Without the ladder you can't reach the roof!",
      });
      return;
    }
    doneRef.current = true;
    setHatchOpen(true);
    setPrintsGlow(true);
    onProgress(1);
    sfx.sparkle();
    timers.current.push(setTimeout(() => sfx.fanfare(), 450));
    timers.current.push(
      setTimeout(() => {
        setDone(true);
        onSolved();
      }, 1500)
    );
  }

  const hlLadder = hintPulse > 0 && !placed && !done && !solved;
  const hlHatch = hintPulse > 0 && placed && printCount >= PRINTS.length && !hatchOpen && !done && !solved;

  return (
    <Scene bg="linear-gradient(180deg,#101820 0%,#1A2530 100%)">
      <style>{`
        @keyframes l416-wiggle { 0%,100% { transform: rotate(0); } 25% { transform: rotate(-4deg); } 60% { transform: rotate(4deg); } }
        @keyframes l416-print { 0% { transform: scale(.3); opacity: 0; } 60% { transform: scale(1.25); opacity: 1; } 100% { transform: scale(1); opacity: .95; } }
        @keyframes l416-beam { 0% { opacity: 0; } 100% { opacity: .4; } }
        @keyframes l416-star { 0% { transform: scale(.2) translateY(8px); opacity: 0; } 30% { transform: scale(1.25) translateY(0); opacity: 1; } 100% { transform: scale(1) translateY(-18px); opacity: 0; } }
        @keyframes l416-hint { 0%,100% { opacity: .25; transform: translate(-50%, -50%) scale(.9); } 50% { opacity: .9; transform: translate(-50%, -50%) scale(1.08); } }
      `}</style>

      {/* night exterior scenery */}
      <div className="absolute" style={{ left: "2%", right: "2%", top: "2%", bottom: "16%" }}>
        <svg viewBox="0 0 900 460" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
          <defs>
            <linearGradient id="l416-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0D1520" />
              <stop offset="60%" stopColor="#1C2B3A" />
              <stop offset="100%" stopColor="#25384A" />
            </linearGradient>
          </defs>
          <rect x="25" y="25" width="850" height="410" rx="28" fill="url(#l416-sky)" stroke="#0A1016" strokeWidth="5" />
          {/* stars */}
          {[
            [120, 60, 2], [180, 46, 1.6], [300, 52, 2], [380, 40, 1.6], [470, 58, 1.8],
            [540, 44, 1.6], [680, 40, 1.8], [740, 58, 1.5], [40, 130, 1.6], [872, 130, 1.6],
          ].map(([sx, sy, sr], i) => (
            <circle key={`st${i}`} cx={sx} cy={sy} r={sr} fill="#FFF8E1" opacity={0.55 + (i % 3) * 0.15} style={{ animation: `breathe ${1.4 + (i % 3) * 0.4}s ${i * 0.2}s ease-in-out infinite` }} />
          ))}
          {/* complete cratered crescent moon with a soft glow */}
          <g transform="translate(620 48)">
            <circle r="30" fill="#FFF3C9" opacity="0.16" style={{ animation: "breathe 2.2s ease-in-out infinite" }} />
            <circle r="18" fill="#FFF3C9" stroke="#E8CF8E" strokeWidth="2.5" />
            <circle cx="7" cy="-6" r="14" fill="#1C2B3A" />
            <circle cx="-6" cy="-2" r="3" fill="#F2E2B4" opacity="0.8" />
            <circle cx="-9" cy="7" r="2.2" fill="#F2E2B4" opacity="0.7" />
            <path d="M -14 14 Q -10 18 -5 17" stroke="#E8CF8E" strokeWidth="2" fill="none" strokeLinecap="round" />
          </g>
          {/* brick building wall */}
          <rect x="25" y="100" width="585" height="272" fill="#4E6472" stroke="#37474F" strokeWidth="5" />
          <g stroke="#42545F" strokeWidth="2.5" opacity="0.75">
            {[128, 156, 184, 212, 312, 340, 368].map((y) => (
              <line key={`h${y}`} x1="28" y1={y} x2="607" y2={y} />
            ))}
            {[80, 150, 220, 290, 360, 430, 500, 570].map((x, i) => (
              <line key={`v1${x}`} x1={x + (i % 2) * 35} y1={i % 2 ? 128 : 100} x2={x + (i % 2) * 35} y2={i % 2 ? 156 : 128} />
            ))}
            {[45, 115, 185, 255, 325, 395, 465, 535].map((x, i) => (
              <line key={`v2${x}`} x1={x + (i % 2) * 35} y1={i % 2 ? 184 : 156} x2={x + (i % 2) * 35} y2={i % 2 ? 212 : 184} />
            ))}
          </g>
          {/* dark lower windows */}
          <rect x="110" y="238" width="72" height="66" rx="9" fill="#37474F" stroke="#2B3A42" strokeWidth="4" />
          <line x1="146" y1="238" x2="146" y2="304" stroke="#2B3A42" strokeWidth="3" />
          <line x1="110" y1="271" x2="182" y2="271" stroke="#2B3A42" strokeWidth="3" />
          <rect x="392" y="238" width="72" height="66" rx="9" fill="#37474F" stroke="#2B3A42" strokeWidth="4" />
          <line x1="428" y1="238" x2="428" y2="304" stroke="#2B3A42" strokeWidth="3" />
          <line x1="392" y1="271" x2="464" y2="271" stroke="#2B3A42" strokeWidth="3" />
          {/* little AC unit under the second lower window (decor) */}
          <rect x="404" y="312" width="48" height="24" rx="5" fill="#546E7A" stroke="#37474F" strokeWidth="3" />
          <line x1="410" y1="320" x2="446" y2="320" stroke="#37474F" strokeWidth="2" />
          <line x1="410" y1="327" x2="446" y2="327" stroke="#37474F" strokeWidth="2" />
          {/* parapet roof edge running right + flat roof band */}
          <rect x="25" y="88" width="850" height="16" rx="5" fill="#37474F" stroke="#263238" strokeWidth="3" />
          <rect x="610" y="104" width="265" height="34" fill="#3E4F59" stroke="#37474F" strokeWidth="3" />
          {/* chimney on the roof band (decor) */}
          <rect x="800" y="64" width="34" height="42" rx="5" fill="#5D4037" stroke="#3E2723" strokeWidth="3" />
          <rect x="795" y="58" width="44" height="10" rx="4" fill="#4E342E" stroke="#3E2723" strokeWidth="2.5" />
          <circle cx="808" cy="80" r="2.4" fill="#3E2723" />
          <circle cx="820" cy="88" r="2.4" fill="#3E2723" />
          {/* glowing upper-floor window */}
          <rect x="206" y="104" width="88" height="76" rx="10" fill="#8D6E63" stroke="#5D4037" strokeWidth="4.5" />
          <rect x="214" y="112" width="72" height="60" rx="6" fill="#FFD154" opacity="0.28" />
          <rect x="222" y="120" width="56" height="44" rx="4" fill="#FFE082" opacity="0.35" />
          <rect x="218" y="112" width="10" height="60" rx="3" fill="#FFF8E1" opacity="0.5" />
          <rect x="272" y="112" width="10" height="60" rx="3" fill="#FFF8E1" opacity="0.5" />
          <line x1="250" y1="112" x2="250" y2="172" stroke="#8D6E63" strokeWidth="4" />
          <rect x="198" y="180" width="104" height="10" rx="5" fill="#6D4C41" stroke="#5D4037" strokeWidth="3" />
          {/* flower box under the glowing window (decor) */}
          <rect x="212" y="190" width="76" height="12" rx="4" fill="#8A5A3B" stroke="#5D4037" strokeWidth="2.5" />
          {[226, 246, 266].map((x, i) => (
            <g key={`fl${i}`} transform={`translate(${x} 190)`}>
              <circle cy="-3" r="4" fill={["#F48FB1", "#FFD54F", "#BA68C8"][i]} />
              <circle cy="-8" r="2.6" fill="#7CB56B" />
            </g>
          ))}
          <polygon points="214,180 286,180 320,380 180,380" fill="#FFD154" opacity="0.07" />
          {/* dotted trail under the prints */}
          {placed && (
            <path d="M 288 88 Q 380 72 448 76 T 604 84 Q 640 88 664 92" fill="none" stroke="#FFF8E1" strokeWidth="3" strokeDasharray="1 10" strokeLinecap="round" opacity="0.35" />
          )}
          {/* boot prints appearing one by one */}
          {PRINTS.map((p, i) =>
            i < printCount ? (
              <g key={`pr${i}`} transform={`translate(${p.x} ${p.y})${p.f ? " scale(-1 1)" : ""}`}>
                <g style={{ transformBox: "fill-box", transformOrigin: "center", animation: "l416-print .35s ease both", filter: printsGlow ? "drop-shadow(0 0 6px #FFD154)" : undefined }}>
                  <path
                    d="M 2 0 L 11 0 L 11 6 Q 11 8.5 13.5 8.5 L 15.5 8.5 Q 18 8.5 18 11 L 18 13 L 2 13 Z"
                    fill={printsGlow ? "#FFD154" : "#ECEFF1"}
                    stroke={printsGlow ? "#C9A227" : "#90A4AE"}
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                    opacity="0.95"
                  />
                </g>
              </g>
            ) : null
          )}
          {/* the roof hatch (tap target) */}
          <g key={wiggleHatch ? "hw" : "hatch"} style={wiggleHatch ? { animation: "l416-wiggle .55s ease both" } : undefined}>
            <rect x="664" y="80" width="72" height="48" rx="8" fill="#141C22" stroke="#37474F" strokeWidth="4" />
            <rect x="672" y="86" width="56" height="34" rx="6" fill="#FFD154" opacity={hatchOpen ? 0.85 : 0.3} />
            {/* hinges */}
            <rect x="666" y="84" width="8" height="6" rx="2" fill="#78909C" />
            <rect x="726" y="84" width="8" height="6" rx="2" fill="#78909C" />
            <g
              style={{
                transformBox: "fill-box",
                transformOrigin: "left bottom",
                transform: hatchOpen ? "rotate(-74deg)" : "rotate(-24deg)",
                transition: "transform .7s cubic-bezier(.4,1.3,.5,1)",
              }}
            >
              <rect x="660" y="30" width="76" height="52" rx="9" fill="#8D6E63" stroke="#5D4037" strokeWidth="4.5" />
              <rect x="670" y="40" width="56" height="32" rx="6" fill="none" stroke="#7A5C50" strokeWidth="3" opacity="0.8" />
              <circle cx="722" cy="76" r="5" fill="#FFD154" stroke="#C9A227" strokeWidth="2.5" />
              <circle cx="684" cy="52" r="2.6" fill="#4E342E" />
              <circle cx="698" cy="52" r="2.6" fill="#4E342E" />
              <path d="M 684 59 Q 691 64 698 59" stroke="#4E342E" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            </g>
          </g>
          {/* warm light beam from the opened hatch */}
          {hatchOpen && <polygon points="668,86 732,86 806,24 616,24" fill="#FFD154" style={{ animation: "l416-beam .9s ease both" }} />}
          {/* ground with grass, tufts + flowers */}
          <rect x="25" y="380" width="850" height="55" fill="#55704F" />
          <line x1="25" y1="380" x2="875" y2="380" stroke="#46604A" strokeWidth="4" />
          {[70, 180, 330, 470, 560, 640, 780, 850].map((x, i) => (
            <path key={`g${x}`} d={`M ${x} 382 L ${x + 6} 366 L ${x + 12} 382 Z`} fill="#6B8E5E" />
          ))}
          {[210, 350, 520, 720].map((x, i) => (
            <g key={`fw${x}`} transform={`translate(${x} 400)`}>
              <line y2="8" stroke="#46604A" strokeWidth="2.5" />
              <circle cy="-2" r="3.4" fill={["#F48FB1", "#FFD54F", "#BA68C8", "#F48FB1"][i]} />
            </g>
          ))}
          <circle cx="836" cy="370" r="16" fill="#4E6E52" />
          <circle cx="852" cy="374" r="11" fill="#4E6E52" />
        </svg>
      </div>

      {/* invisible drop zone over the upper window (pad 40) */}
      <div
        ref={(el) => {
          winTargetRef.current = el;
        }}
        className="pointer-events-none absolute"
        style={{ left: `${pctX(WINDOW_TARGET.x)}%`, top: `${pctY(WINDOW_TARGET.y)}%`, width: "13%", minWidth: 110, height: "20%", minHeight: 90, transform: "translate(-50%, -50%)", zIndex: 8 }}
        aria-hidden
      />

      {/* the placed upright ladder */}
      {placed && (
        <div
          className="pointer-events-none absolute"
          style={{ left: `${pctX(LADDER_PLACED.x)}%`, top: `${pctY(LADDER_PLACED.y)}%`, width: "5.6%", minWidth: 44, aspectRatio: "44 / 210", transform: "translate(-50%, -50%)", zIndex: 12 }}
        >
          <div style={{ animation: "pop-in .4s ease both", filter: "drop-shadow(0 4px 6px rgba(0,0,0,.35))" }}>
            <LadderArt vertical />
          </div>
        </div>
      )}

      {/* the draggable ladder lying on the ground */}
      {!placed && (
        <div
          className="absolute"
          style={{ left: `${pctX(LADDER_START.x)}%`, top: `${pctY(LADDER_START.y)}%`, width: "25%", minWidth: 200, height: "11%", minHeight: 46, transform: "translate(-50%, -50%)", zIndex: ladderDrag.dragging ? 50 : 15 }}
        >
          <Pulse active={hlLadder}>
            <button
              ref={(el) => {
                ladderRef.current = el;
              }}
              type="button"
              {...(solved || done ? {} : ladderDrag.bind)}
              aria-label={fa ? "نردبان چوبی" : "the wooden ladder"}
              disabled={solved || done}
              className="block h-full w-full border-none bg-transparent p-0"
              style={{
                transform: `translate(${ladderDrag.x}px, ${ladderDrag.y}px)`,
                transition: ladderDrag.dragging ? "none" : "transform .45s cubic-bezier(.3,1.4,.5,1)",
                touchAction: "none",
                cursor: ladderDrag.dragging ? "grabbing" : "grab",
                filter: "drop-shadow(0 4px 6px rgba(0,0,0,.35))",
              }}
            >
              <LadderArt vertical={false} />
            </button>
          </Pulse>
        </div>
      )}

      {/* tap target on the roof hatch */}
      <div
        className="absolute"
        style={{ left: `${pctX(HATCH.x)}%`, top: `${pctY(HATCH.y)}%`, width: "11%", minWidth: 96, height: "22%", minHeight: 96, transform: "translate(-50%, -50%)", zIndex: 16 }}
      >
        {hlHatch && (
          <div
            key={`hh${hintPulse}`}
            className="pointer-events-none absolute"
            style={{
              left: "50%",
              top: "50%",
              width: "190%",
              aspectRatio: "1 / 1",
              transform: "translate(-50%, -50%)",
              background: "radial-gradient(circle, rgba(255,209,84,.5) 0%, rgba(255,209,84,0) 68%)",
              animation: "l416-hint 1.1s ease-in-out 2",
            }}
            aria-hidden
          />
        )}
        <button
          type="button"
          aria-label={fa ? "دریچهٔ سقف" : "the roof hatch"}
          onClick={tapHatch}
          disabled={solved || done}
          className="block h-full w-full border-none bg-transparent p-0"
          style={{ cursor: solved || done ? "default" : "pointer" }}
        />
      </div>

      {/* sparkles at the opened hatch */}
      {hatchOpen &&
        SPARKS.map((p, k) => (
          <svg
            key={`sp${k}`}
            viewBox="0 0 20 20"
            className="pointer-events-none absolute z-30 w-[2.2%]"
            style={{ left: `${pctX(p.x)}%`, top: `${pctY(p.y)}%`, animation: `l416-star 1s ${p.d}s ease both` }}
            aria-hidden
          >
            <path d="M 10 1 L 12 7 L 18 7.5 L 13.5 11.5 L 15 17.5 L 10 14 L 5 17.5 L 6.5 11.5 L 2 7.5 L 8 7 Z" fill="#FFD154" stroke="#C9A227" strokeWidth="1.4" />
          </svg>
        ))}

      {/* celebration */}
      {done && (
        <>
          <div
            className="pointer-events-none absolute z-40 w-fit px-4 py-1.5"
            style={{ left: 0, right: 0, top: "2.5%", margin: "0 auto", width: "fit-content", background: "#FFD154", color: "#263238", border: "3px solid #C9A227", borderRadius: 999, animation: "pop-in .4s ease both", whiteSpace: "nowrap" }}
            role="status"
          >
            <span className="text-sm font-black" dir={fa ? "rtl" : "ltr"}>
              {fa ? "مسیر فرار از دریچهٔ سقف پیدا شد!" : "The rooftop escape route is found!"}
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
