"use client";

import React, { useEffect, useRef, useState } from "react";
import type { LevelProps } from "@/lib/game/types";
import { Scene, sfx } from "./shared";

/* ------------------------------------------------------------------ */
/* Level 402 — The Footprints. DOCX: «چه کسی آخرین بار وارد اتاق       */
/* شده است؟» / "Who entered the room last?"                            */
/* Mechanic: Footprint Trace Suspect Match (medium). A hallway with a  */
/* honey wooden floor: from the open door a trail of FRESH footprints  */
/* (dark, ROUND, glossy-edged prints) curves to a puddle. Three        */
/* suspects stand on the right with DISTINCT footwear: a grandma with  */
/* pointy curly slippers, a kid with round glossy yellow RAIN BOOTS    */
/* (the match!), and a guard with big rectangular boots. Tapping the   */
/* trail hops a gold magnifier ring print-to-print as an observe aid   */
/* (no penalty, onProgress milestone after enough hops). Tapping the   */
/* wrong suspect → head-shake + sfx.fail + onMistake. Tapping the kid  */
/* → boots sparkle, a dotted gold trace links prints → suspect,        */
/* sparkle → chime → fanfare → onSolved. DIFFERS from L394 (gate       */
/* reflection pick) and L364 (key silhouette): shoe-to-print shape     */
/* comparison with a trace-aid, tap the character.                     */
/* FULL VISUAL REBUILD: warmer hallway (ceiling lamp, wall art, coat   */
/* rack, plant, runner rug), a welcoming open door with light spilling */
/* in, and fuller-bodied characters with ground shadows.               */
/* ------------------------------------------------------------------ */

const pctX = (x: number) => (x / 900) * 96 + 2;
const pctY = (y: number) => (y / 460) * 82 + 2;

const TRAIL: Array<{ x: number; y: number; flip: boolean }> = [
  { x: 150, y: 386, flip: false },
  { x: 205, y: 356, flip: true },
  { x: 262, y: 336, flip: false },
  { x: 322, y: 324, flip: true },
  { x: 384, y: 322, flip: false },
  { x: 446, y: 328, flip: true },
];
const PUDDLE = { x: 505, y: 340 };
const SUSPECTS = [
  { x: 590, y: 276 },
  { x: 710, y: 276 },
  { x: 830, y: 276 },
];

function GrandmaArt() {
  return (
    <svg viewBox="0 0 120 160" className="block w-full" aria-hidden>
      <ellipse cx="60" cy="152" rx="34" ry="5" fill="#8A6B45" opacity="0.25" />
      {/* gray hair: bun + hairline */}
      <circle cx="60" cy="12" r="8" fill="#C7B8D9" stroke="#9E8EC0" strokeWidth="2.5" />
      {/* arms */}
      <path d="M 36 70 Q 24 82 26 96" stroke="#AB47BC" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M 84 70 Q 96 82 94 96" stroke="#AB47BC" strokeWidth="7" fill="none" strokeLinecap="round" />
      <circle cx="26" cy="99" r="4.5" fill="#F5DCC0" stroke="#B98E5A" strokeWidth="2" />
      <circle cx="94" cy="99" r="4.5" fill="#F5DCC0" stroke="#B98E5A" strokeWidth="2" />
      {/* head */}
      <circle cx="60" cy="34" r="20" fill="#F5DCC0" stroke="#B98E5A" strokeWidth="3" />
      <path d="M 40 34 Q 40 16 60 15 Q 80 16 80 34 Q 72 25 60 25 Q 48 25 40 34 Z" fill="#C7B8D9" stroke="#9E8EC0" strokeWidth="2.5" strokeLinejoin="round" />
      {/* round glasses + eyes */}
      <circle cx="52" cy="33" r="6.5" fill="none" stroke="#6D4C41" strokeWidth="2.4" />
      <circle cx="68" cy="33" r="6.5" fill="none" stroke="#6D4C41" strokeWidth="2.4" />
      <line x1="58.5" y1="33" x2="61.5" y2="33" stroke="#6D4C41" strokeWidth="2.4" />
      <circle cx="52" cy="33" r="2.4" fill="#4E342E" />
      <circle cx="68" cy="33" r="2.4" fill="#4E342E" />
      {/* nose, smile, blush */}
      <path d="M 59 38 Q 61.5 40 59 42" stroke="#B98E5A" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M 54 45 Q 60 49 66 45" stroke="#4E342E" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <circle cx="45" cy="39" r="3" fill="#F8BBD0" opacity="0.8" />
      <circle cx="75" cy="39" r="3" fill="#F8BBD0" opacity="0.8" />
      {/* purple dress with collar + buttons */}
      <path d="M 34 58 Q 30 92 44 122 L 76 122 Q 90 92 86 58 Q 60 50 34 58 Z" fill="#AB47BC" stroke="#7B1FA2" strokeWidth="3" />
      <path d="M 50 57 Q 60 63 70 57" stroke="#E1BEE7" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="60" cy="72" r="2.4" fill="#E1BEE7" />
      <circle cx="60" cy="86" r="2.4" fill="#E1BEE7" />
      <circle cx="60" cy="100" r="2.4" fill="#E1BEE7" />
      {/* pointy curly slippers (her signature) */}
      <path d="M 38 122 L 34 132 L 52 132 L 48 122 Z" fill="#4E342E" />
      <path d="M 72 122 L 68 132 L 86 132 L 82 122 Z" fill="#4E342E" />
      <path d="M 34 132 Q 28 132 26 126 Q 24 132 30 136 Q 36 136 34 132 Z" fill="#8D6E63" stroke="#5D4037" strokeWidth="2" />
      <path d="M 86 132 Q 92 132 94 126 Q 96 132 90 136 Q 84 136 86 132 Z" fill="#8D6E63" stroke="#5D4037" strokeWidth="2" />
      {/* cane */}
      <line x1="100" y1="80" x2="100" y2="136" stroke="#8D6E63" strokeWidth="4" strokeLinecap="round" />
      <path d="M 100 80 q 0 -8 -8 -8" fill="none" stroke="#8D6E63" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

function KidArt() {
  return (
    <svg viewBox="0 0 120 160" className="block w-full" aria-hidden>
      <ellipse cx="60" cy="152" rx="34" ry="5" fill="#8A6B45" opacity="0.25" />
      {/* arms */}
      <path d="M 40 68 Q 26 78 24 92" stroke="#FFD54F" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M 80 68 Q 94 78 96 92" stroke="#FFD54F" strokeWidth="7" fill="none" strokeLinecap="round" />
      <circle cx="24" cy="95" r="4.5" fill="#FFE0B2" stroke="#B07B4F" strokeWidth="2" />
      <circle cx="96" cy="95" r="4.5" fill="#FFE0B2" stroke="#B07B4F" strokeWidth="2" />
      {/* head */}
      <circle cx="60" cy="42" r="20" fill="#FFE0B2" stroke="#B07B4F" strokeWidth="3" />
      {/* messy green hair with fringe */}
      <path d="M 38 24 Q 60 4 82 24 L 82 32 Q 60 24 38 32 Z" fill="#7CB56B" stroke="#5E9150" strokeWidth="3" strokeLinejoin="round" />
      <ellipse cx="86" cy="28" rx="10" ry="4.5" fill="#5E9150" />
      {/* eyes with glints */}
      <circle cx="53" cy="38" r="2.8" fill="#4E342E" />
      <circle cx="67" cy="38" r="2.8" fill="#4E342E" />
      <circle cx="54" cy="37" r="1" fill="#FFFFFF" />
      <circle cx="68" cy="37" r="1" fill="#FFFFFF" />
      {/* happy open smile + blush */}
      <path d="M 53 46 Q 60 53 67 46" stroke="#4E342E" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <circle cx="46" cy="45" r="3.4" fill="#F8BBD0" opacity="0.85" />
      <circle cx="74" cy="45" r="3.4" fill="#F8BBD0" opacity="0.85" />
      {/* yellow shirt with collar + green pocket */}
      <path d="M 42 62 Q 30 96 40 118 L 80 118 Q 90 96 78 62 Q 60 56 42 62 Z" fill="#FFD54F" stroke="#E0B23F" strokeWidth="3" />
      <path d="M 50 61 Q 60 67 70 61" stroke="#E0B23F" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <rect x="52" y="72" width="16" height="20" rx="6" fill="#7CB56B" />
      {/* round glossy yellow rain boots (the match!) */}
      <path d="M 46 118 L 44 132 L 62 132 L 60 118 Z" fill="#FFC107" stroke="#E0B23F" strokeWidth="2.6" />
      <path d="M 74 118 L 72 132 L 90 132 L 88 118 Z" fill="#FFC107" stroke="#E0B23F" strokeWidth="2.6" />
      <rect x="43" y="116" width="20" height="5" rx="2.5" fill="#E0B23F" />
      <rect x="71" y="116" width="20" height="5" rx="2.5" fill="#E0B23F" />
      <path d="M 42 132 Q 38 136 44 138 L 64 138 Q 66 134 62 132 Z" fill="#FFD54F" stroke="#E0B23F" strokeWidth="2.6" />
      <path d="M 70 132 Q 66 136 72 138 L 92 138 Q 94 134 90 132 Z" fill="#FFD54F" stroke="#E0B23F" strokeWidth="2.6" />
      <circle cx="50" cy="127" r="2.6" fill="#FFFDF5" />
      <circle cx="78" cy="127" r="2.6" fill="#FFFDF5" />
      <ellipse cx="53" cy="127" rx="2" ry="3.4" fill="#FFFDF5" opacity="0.6" />
      <ellipse cx="81" cy="127" rx="2" ry="3.4" fill="#FFFDF5" opacity="0.6" />
    </svg>
  );
}

function GuardArt() {
  return (
    <svg viewBox="0 0 120 160" className="block w-full" aria-hidden>
      <ellipse cx="60" cy="154" rx="36" ry="5" fill="#8A6B45" opacity="0.25" />
      {/* arms */}
      <path d="M 38 76 Q 24 88 26 102" stroke="#6D4C41" strokeWidth="8" fill="none" strokeLinecap="round" />
      <path d="M 82 76 Q 96 88 94 102" stroke="#6D4C41" strokeWidth="8" fill="none" strokeLinecap="round" />
      <circle cx="26" cy="105" r="4.5" fill="#FFE0B2" stroke="#B07B4F" strokeWidth="2" />
      <circle cx="94" cy="105" r="4.5" fill="#FFE0B2" stroke="#B07B4F" strokeWidth="2" />
      {/* service cap with visor + badge */}
      <path d="M 36 30 Q 60 8 84 30 L 84 38 L 36 38 Z" fill="#8D6E63" stroke="#5D4037" strokeWidth="3" />
      <rect x="32" y="36" width="56" height="7" rx="3.5" fill="#5D4037" />
      <circle cx="60" cy="22" r="3.5" fill="#FFD54F" stroke="#C9A227" strokeWidth="1.6" />
      {/* head */}
      <circle cx="60" cy="52" r="18" fill="#FFE0B2" stroke="#B07B4F" strokeWidth="3" />
      {/* eyes with glints */}
      <circle cx="53" cy="48" r="2.8" fill="#4E342E" />
      <circle cx="67" cy="48" r="2.8" fill="#4E342E" />
      <circle cx="54" cy="47" r="1" fill="#FFFFFF" />
      <circle cx="68" cy="47" r="1" fill="#FFFFFF" />
      {/* friendly mouth */}
      <path d="M 54 58 Q 60 62 66 58" stroke="#4E342E" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      {/* uniform with collar, buttons + belt */}
      <path d="M 40 70 Q 28 100 38 120 L 82 120 Q 92 100 80 70 Q 60 64 40 70 Z" fill="#6D4C41" stroke="#4E342E" strokeWidth="3" />
      <path d="M 52 67 L 60 75 L 68 67" stroke="#4E342E" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="52" cy="82" r="2.4" fill="#FFD54F" />
      <circle cx="68" cy="82" r="2.4" fill="#FFD54F" />
      <rect x="39" y="104" width="42" height="6" rx="3" fill="#3E2723" />
      <rect x="56" y="103" width="8" height="8" rx="2" fill="#FFD54F" stroke="#C9A227" strokeWidth="1.4" />
      {/* big rectangular boots (his signature) */}
      <path d="M 42 120 L 38 140 L 60 140 L 58 120 Z" fill="#4E342E" stroke="#3E2723" strokeWidth="2.6" />
      <path d="M 78 120 L 74 140 L 96 140 L 92 120 Z" fill="#4E342E" stroke="#3E2723" strokeWidth="2.6" />
      <rect x="34" y="138" width="28" height="8" rx="3" fill="#3E2723" />
      <rect x="70" y="138" width="28" height="8" rx="3" fill="#3E2723" />
      <line x1="42" y1="132" x2="56" y2="132" stroke="#5D4037" strokeWidth="2" />
      <line x1="78" y1="132" x2="92" y2="132" stroke="#5D4037" strokeWidth="2" />
    </svg>
  );
}

function PrintShape({ flip }: { flip: boolean }) {
  return (
    <g transform={flip ? "scale(-1,1)" : undefined}>
      <ellipse rx="10" ry="13" fill="#4E342E" />
      <circle cy="-15" r="6" fill="#4E342E" />
      <circle cx="-3" cy="-6" r="2" fill="#FFFDF5" opacity="0.8" />
      <circle cx="-4" cy="6" r="1.6" fill="#FFFDF5" opacity="0.7" />
    </g>
  );
}

export default function Level402({ lang, solved, onSolved, onMistake, onProgress, hintPulse }: LevelProps) {
  const [magIdx, setMagIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [shakeIdx, setShakeIdx] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const doneRef = useRef(false);
  const lastWrongRef = useRef(0);
  const progRef = useRef(false);
  const fa = lang === "fa";

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function tapTrail() {
    if (solved || doneRef.current) return;
    sfx.click();
    setMagIdx((v) => {
      const next = (v + 1) % (TRAIL.length + 1);
      return next;
    });
    if (!progRef.current && magIdx + 1 >= 3) {
      progRef.current = true;
      onProgress(0.5);
    }
  }

  function tapSuspect(i: number) {
    if (solved || doneRef.current) return;
    if (i === 1) {
      doneRef.current = true;
      setPicked(1);
      onProgress(1);
      sfx.sparkle();
      timers.current.push(setTimeout(() => sfx.chime(), 400));
      timers.current.push(setTimeout(() => sfx.fanfare(), 900));
      timers.current.push(
        setTimeout(() => {
          setDone(true);
          onSolved();
        }, 2000)
      );
      return;
    }
    const now = Date.now();
    if (now - lastWrongRef.current < 1500) return;
    lastWrongRef.current = now;
    sfx.fail();
    setShakeIdx(i);
    timers.current.push(setTimeout(() => setShakeIdx(null), 700));
    onMistake({
      fa: "کفش‌های او با ردپاها جور نیست! ردپاها لبهٔ گرد و براق دارند.",
      en: "Their shoes do not match the prints! The prints have round, shiny edges.",
    });
  }

  const hlTrail = hintPulse > 0 && !done && !solved;
  const hlKid = hintPulse > 0 && !done && !solved;
  const showMag = magIdx > 0 && !done && !solved;

  return (
    <Scene bg="#F8EEDC">
      <style>{`
        @keyframes l402-mag { 0% { transform: scale(.5); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
        @keyframes l402-no { 0%,100% { transform: rotate(0); } 25% { transform: rotate(-7deg); } 60% { transform: rotate(7deg); } }
        @keyframes l402-wave { 0%,100% { transform: translateY(0); } 40% { transform: translateY(-10px); } }
        @keyframes l402-trace { to { stroke-dashoffset: 0; } }
        @keyframes l402-boot { 0%,100% { filter: drop-shadow(0 0 0 rgba(255,209,84,0)); } 50% { filter: drop-shadow(0 0 12px rgba(255,209,84,.95)); } }
        @keyframes l402-lamp { 0%,100% { opacity: .5; } 50% { opacity: .8; } }
      `}</style>

      {/* hallway scenery */}
      <div className="absolute" style={{ left: "2%", right: "2%", top: "2%", bottom: "16%" }}>
        <svg viewBox="0 0 900 460" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
          {/* room shell */}
          <rect x="25" y="25" width="850" height="410" rx="28" fill="#F6E7CE" stroke="#B98E5A" strokeWidth="5" />
          {/* ceiling + hanging lamp */}
          <rect x="25" y="25" width="850" height="34" rx="16" fill="#EFDCC0" />
          <line x1="330" y1="59" x2="330" y2="86" stroke="#7A5C48" strokeWidth="4" />
          <path d="M 306 86 Q 330 70 354 86 L 348 100 L 312 100 Z" fill="#E8A26B" stroke="#B05A3C" strokeWidth="3" />
          <circle cx="330" cy="97" r="6" fill="#FFE082" stroke="#C9A227" strokeWidth="2" style={{ animation: "l402-lamp 1.8s ease-in-out infinite" }} />
          {/* wall art (decor) */}
          <g>
            <rect x="392" y="88" width="64" height="50" rx="8" fill="#FFF7EA" stroke="#B98E5A" strokeWidth="4" />
            <path d="M 404 126 L 420 104 L 436 126 Z" fill="#7CB56B" />
            <circle cx="442" cy="102" r="6" fill="#FFD54F" />
          </g>
          <g>
            <rect x="486" y="96" width="54" height="42" rx="8" fill="#FFF7EA" stroke="#B98E5A" strokeWidth="4" />
            <path d="M 496 128 Q 512 108 530 128" fill="none" stroke="#7EA8D8" strokeWidth="4" strokeLinecap="round" />
          </g>
          {/* coat rack by the door */}
          <line x1="238" y1="112" x2="238" y2="228" stroke="#8D6E63" strokeWidth="7" strokeLinecap="round" />
          <path d="M 226 116 q 12 -12 24 0" fill="none" stroke="#8D6E63" strokeWidth="6" strokeLinecap="round" />
          <path d="M 214 132 q 16 -14 26 -2 q -6 12 -14 12 q -10 0 -12 -10 Z" fill="#B05A3C" stroke="#8A4530" strokeWidth="3" />
          <ellipse cx="238" cy="230" rx="26" ry="6" fill="#8A6B45" opacity="0.2" />
          {/* wainscot + baseboard */}
          <rect x="25" y="216" width="850" height="10" fill="#E3CDA6" />
          <line x1="25" y1="226" x2="875" y2="226" stroke="#C9A96E" strokeWidth="3" />
          {/* honey wooden floor */}
          <rect x="25" y="226" width="850" height="209" rx="20" fill="#DFC08C" />
          {[92, 190, 288, 386, 484, 582, 680, 778].map((x) => (
            <line key={x} x1={x} y1="232" x2={x} y2="428" stroke="#C9A96E" strokeWidth="3" />
          ))}
          <line x1="25" y1="300" x2="875" y2="300" stroke="#CBA96E" strokeWidth="3" opacity="0.7" />
          <line x1="25" y1="368" x2="875" y2="368" stroke="#CBA96E" strokeWidth="3" opacity="0.7" />
          {/* runner rug under the suspects */}
          <rect x="540" y="352" width="322" height="40" rx="14" fill="#E8B98B" stroke="#C98D5A" strokeWidth="3" opacity="0.85" />
          <line x1="556" y1="372" x2="846" y2="372" stroke="#C98D5A" strokeWidth="3" strokeDasharray="10 8" opacity="0.6" />
          {/* potted plant (top-right corner decor) */}
          <g transform="translate(846 120)">
            <path d="M -16 24 L 16 24 L 10 52 L -10 52 Z" fill="#C96F4A" stroke="#9E5436" strokeWidth="3" />
            <path d="M 0 24 Q -18 6 -26 -8 M 0 24 Q 0 0 2 -14 M 0 24 Q 16 8 24 -4" fill="none" stroke="#4E9B5F" strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="-26" cy="-10" rx="8" ry="5" fill="#7CB56B" transform="rotate(-38 -26 -10)" />
            <ellipse cx="3" cy="-16" rx="8" ry="5" fill="#7CB56B" />
            <ellipse cx="24" cy="-6" rx="8" ry="5" fill="#7CB56B" transform="rotate(30 24 -6)" />
          </g>
          {/* open door on the left with warm light */}
          <rect x="34" y="70" width="88" height="156" rx="10" fill="#8D6E63" stroke="#5D4037" strokeWidth="5" />
          <rect x="46" y="82" width="64" height="132" rx="6" fill="#A98274" />
          <circle cx="100" cy="150" r="5" fill="#FFD54F" stroke="#C9A227" strokeWidth="2" />
          <rect x="118" y="66" width="10" height="160" rx="4" fill="#6D4C41" stroke="#5D4037" strokeWidth="3" />
          <path d="M 128 226 L 156 344 L 214 344 L 156 226 Z" fill="#FFF3D6" opacity="0.5" />
          {/* fresh footprints */}
          {TRAIL.map((p, i) => (
            <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${i % 2 ? -14 : 12})`} opacity={done ? 1 : 0.92}>
              <PrintShape flip={p.flip} />
            </g>
          ))}
          {/* the puddle at the end */}
          <ellipse cx={PUDDLE.x} cy={PUDDLE.y} rx="34" ry="13" fill="#C7BDB4" stroke="#9E9E9E" strokeWidth="3" />
          <ellipse cx="498" cy="336" rx="10" ry="3.5" fill="#FFFDF5" opacity="0.85" />
          {/* dotted gold trace from puddle to the kid (correct pick) */}
          {picked === 1 && (
            <path
              d={`M ${PUDDLE.x + 30} ${PUDDLE.y} Q 620 240 ${SUSPECTS[1].x - 40} ${SUSPECTS[1].y + 60}`}
              fill="none"
              stroke="#C9A227"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray="4 14"
              pathLength={100}
              strokeDashoffset={100}
              style={{ animation: "l402-trace .8s .2s ease forwards" }}
            />
          )}
        </svg>
      </div>

      {/* magnifier ring hopping along the trail */}
      {showMag && (
        <div
          className="pointer-events-none absolute"
          style={{ left: `${pctX(TRAIL[magIdx - 1].x)}%`, top: `${pctY(TRAIL[magIdx - 1].y)}%`, width: "10%", minWidth: 72, aspectRatio: "1 / 1", transform: "translate(-50%, -50%)", zIndex: 16 }}
          aria-hidden
        >
          <div key={magIdx} style={{ animation: "l402-mag .25s ease both" }}>
            <svg viewBox="0 0 60 60" className="block w-full">
              <circle cx="30" cy="30" r="25" fill="rgba(255,209,84,.16)" stroke="#C9A227" strokeWidth="4" strokeDasharray="8 7" />
              <circle cx="30" cy="30" r="4" fill="#C9A227" />
            </svg>
          </div>
        </div>
      )}

      {/* trail observe zone */}
      <button
        type="button"
        aria-label={fa ? "ردپاها را بررسی کن" : "inspect the footprints"}
        onClick={tapTrail}
        disabled={solved || done}
        className="absolute border-none bg-transparent p-0"
        style={{
          left: `${pctX(300)}%`,
          top: `${pctY(348)}%`,
          width: "38%",
          height: "30%",
          transform: "translate(-50%, -50%)",
          zIndex: 14,
          cursor: "pointer",
          border: hlTrail ? "4px dashed #FFD154" : undefined,
          borderRadius: 20,
          background: hlTrail ? "rgba(255,209,84,.08)" : undefined,
        }}
      />

      {/* the three suspects */}
      {SUSPECTS.map((s, i) => (
        <div
          key={i}
          className="absolute"
          style={{ left: `${pctX(s.x)}%`, top: `${pctY(s.y)}%`, width: "13%", minWidth: 58, transform: "translate(-50%, -50%)", zIndex: 15 }}
        >
          <button
            type="button"
            aria-label={
              i === 0
                ? fa ? "مادربزرگ با دمپایی" : "grandma with slippers"
                : i === 1
                  ? fa ? "بچه با کفش‌های بارانی" : "kid with rain boots"
                  : fa ? "نگهبان با چکمه" : "guard with big boots"
            }
            onClick={() => tapSuspect(i)}
            disabled={solved || done}
            className="block w-full border-none bg-transparent p-0"
            style={{
              cursor: done || solved ? "default" : "pointer",
              filter: picked === 1 && i === 1 ? "drop-shadow(0 0 14px rgba(255,209,84,.9))" : "drop-shadow(0 3px 4px rgba(0,0,0,.22))",
            }}
          >
            <div
              style={{
                animation:
                  picked === 1 && i === 1
                    ? "l402-wave .7s ease-in-out 2"
                    : shakeIdx === i
                      ? "l402-no .5s ease both"
                      : undefined,
                border: hlKid && i === 1 ? "4px dashed #FFD154" : undefined,
                borderRadius: 18,
              }}
            >
              {i === 0 && <GrandmaArt />}
              {i === 1 && (
                <div style={{ animation: picked === 1 && i === 1 ? "l402-boot 1s ease-in-out 3" : undefined }}>
                  <KidArt />
                </div>
              )}
              {i === 2 && <GuardArt />}
            </div>
          </button>
        </div>
      ))}

      {/* celebration */}
      {done && (
        <>
          <div
            className="pointer-events-none absolute z-40 w-fit px-4 py-1.5"
            style={{ left: 0, right: 0, top: "2.5%", margin: "0 auto", width: "fit-content", background: "#FFD154", color: "#4A3660", border: "3px solid #C9A227", borderRadius: 999, animation: "pop-in .4s ease both", whiteSpace: "nowrap" }}
            role="status"
          >
            <span className="text-sm font-black" dir={fa ? "rtl" : "ltr"}>
              {fa ? "رد پاها او را لو داد!" : "The footprints gave him away!"}
            </span>
          </div>
          {["#FFD54F", "#7CB56B", "#F48FB1", "#E8A26B"].map((c, i) => (
            <svg key={`cf${i}`} viewBox="0 0 16 16" className="pointer-events-none absolute z-40 w-[3.2%]" style={{ left: `${16 + i * 20}%`, top: "9%", animation: `confetti-fall 1.5s ${i * 0.15}s ease-in forwards` }} aria-hidden>
              <path d="M 8 1 L 10 6 L 15 6.4 L 11.2 9.8 L 12.6 14.6 L 8 12 L 3.4 14.6 L 4.8 9.8 L 1 6.4 L 6 6 Z" fill={c} stroke="#C9A227" strokeWidth="1.4" />
            </svg>
          ))}
        </>
      )}
    </Scene>
  );
}
