"use client";

import React, { useEffect, useRef, useState } from "react";
import type { LevelProps } from "@/lib/game/types";
import { Scene, sfx, useDragMove, overElement } from "./shared";

/* ------------------------------------------------------------------ */
/* Level 411 — The Coded Message. DOCX: «پیام رمزگذاری‌شده را رمزگشایی */
/* کن.» / «حروف را طبق کلید رمز روی میز جایگزین کن.» / "Decode the     */
/* encrypted message." / "Replace the letters using the cipher key on  */
/* the desk."                                                          */
/* Mechanic: Cipher Key Slot Decode (special, multi-drag). A big       */
/* wooden desk with spy evidence: LEFT a cream KEY CARD at (184,185)   */
/* showing three rows: square→پ، triangle→د، circle→ر. CENTER a        */
/* message paper strip (450,222) with THREE slots left→right: [circle] */
/* (384,228) [triangle] (450,228) [square] (516,228) + a note          */
/* «از راست بخوان» / "Read from the right" (Persian reads RTL, so      */
/* rightmost square = پ). BOTTOM: three draggable letter tiles پ د ر   */
/* at (300,380), (450,380), (600,380). Dropping a tile on its          */
/* matching-shape slot snaps the letter in with gold glow + sfx.pop +  */
/* onProgress(n/3); a WRONG slot → tile springs back + slot shake +    */
/* rate-limited mistake «این شکافِ این حرف نیست؛ به کلید رمز نگاه       */
/* کن». All 3 placed → the paper shows «پدر» big and glowing,          */
/* sfx.chime → sparkle → fanfare → pill + confetti → onSolved ≈2s.     */
/* FULL VISUAL REBUILD: spy-office mood — slate wall with a pinned     */
/* evidence corkboard, desk lamp, the cipher key card NOW actually     */
/* rendered on the desk (it was described but missing before), richer  */
/* desk wood, keep every interactive coordinate identical.             */
/* HARD RULE: tile/slot refs live in useRef arrays accessed ONLY as    */
/* .current[i] (Level393 multi-drag pattern). hintPulse pulses the     */
/* key card.                                                           */
/* KEY COORDS: key card (184,185); slots (384,228)/(450,228)/          */
/* (516,228); tiles (300,380)/(450,380)/(600,380).                     */
/* ------------------------------------------------------------------ */

const pctX = (x: number) => (x / 900) * 96 + 2;
const pctY = (y: number) => (y / 460) * 82 + 2;
const CAPTION_STYLE: React.CSSProperties = { textShadow: "0 1px 3px rgba(255,255,255,.65)" };
const CONFETTI_COLORS = ["#FFD154", "#7EA8D8", "#F48FB1", "#7FCB8F"];
const SLOT_Y = 228;

const SLOTS = [
  { x: 384, kind: "circle" as const },
  { x: 450, kind: "triangle" as const },
  { x: 516, kind: "square" as const },
];
const TILES = [
  { x: 300, ch: "پ", slot: 2, fa: "کاشی پ", en: "tile P" },
  { x: 450, ch: "د", slot: 1, fa: "کاشی د", en: "tile D" },
  { x: 600, ch: "ر", slot: 0, fa: "کاشی ر", en: "tile R" },
];

function KeyShape({ kind }: { kind: "circle" | "triangle" | "square" }) {
  return (
    <svg viewBox="0 0 28 28" className="block h-full w-full" aria-hidden>
      {kind === "circle" && <circle cx="14" cy="14" r="9.5" fill="none" stroke="#C9A227" strokeWidth="3" />}
      {kind === "triangle" && <path d="M 14 4 L 24 23 L 4 23 Z" fill="none" stroke="#C9A227" strokeWidth="3" strokeLinejoin="round" />}
      {kind === "square" && <rect x="4.5" y="4.5" width="19" height="19" rx="3" fill="none" stroke="#C9A227" strokeWidth="3" />}
    </svg>
  );
}

/* one row of the cipher key card: shape → letter */
function KeyRow({ kind, ch }: { kind: "circle" | "triangle" | "square"; ch: string }) {
  return (
    <div className="flex items-center justify-between" style={{ gap: 4 }}>
      <span className="block shrink-0 rounded-md" style={{ width: 26, height: 26, background: "#FFFDF5", border: "2px solid #D9C6A6", padding: 3 }}>
        <KeyShape kind={kind} />
      </span>
      <svg viewBox="0 0 24 12" className="shrink-0" style={{ width: 20 }} aria-hidden>
        <path d="M 3 6 H 19 M 14 2 L 20 6 L 14 10" stroke="#B98E5A" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="flex shrink-0 items-center justify-center rounded-md font-black" style={{ width: 26, height: 26, background: "#FFF4DF", border: "2px solid #C9A227", color: "#4A3660", fontSize: 16 }} dir="rtl">
        {ch}
      </span>
    </div>
  );
}

export default function Level411({ lang, solved, onSolved, onMistake, onProgress, hintPulse }: LevelProps) {
  const [placed, setPlaced] = useState<boolean[]>([false, false, false]);
  const [done, setDone] = useState(false);
  const [shakeSlot, setShakeSlot] = useState<number | null>(null);
  const tileRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const slotRefs = useRef<Array<HTMLDivElement | null>>([]);
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const doneRef = useRef(false);
  const lastWrongRef = useRef(0);
  const fa = lang === "fa";

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const placedCount = placed.filter(Boolean).length;
  const allPlaced = placedCount === 3;

  function winSeq() {
    if (doneRef.current) return;
    doneRef.current = true;
    onProgress(1);
    sfx.chime();
    timers.current.push(setTimeout(() => sfx.sparkle(), 350));
    timers.current.push(setTimeout(() => sfx.fanfare(), 900));
    timers.current.push(
      setTimeout(() => {
        setDone(true);
        onSolved();
      }, 2000)
    );
  }

  function placeTile(i: number) {
    setPlaced((prev) => {
      const nx = [...prev];
      nx[i] = true;
      return nx;
    });
    sfx.pop();
    const n = placedCount + 1;
    onProgress(n / 3);
    if (n >= 3) winSeq();
  }

  function dropTile(i: number, api: { reset: () => void }) {
    if (solved || doneRef.current || placed[i]) {
      api.reset();
      return;
    }
    /* nearest-center match: the three slots sit side by side, so a
       first-match loop could steal a drop landing in a neighbour's
       padded rect */
    let hit = -1;
    let bestD = Infinity;
    for (let j = 0; j < 3; j++) {
      const tileEl = tileRefs.current[i];
      const slotEl = slotRefs.current[j];
      if (!tileEl || !slotEl || !overElement(tileEl, slotEl, 24)) continue;
      const a = tileEl.getBoundingClientRect();
      const b = slotEl.getBoundingClientRect();
      const dx = a.left + a.width / 2 - (b.left + b.width / 2);
      const dy = a.top + a.height / 2 - (b.top + b.height / 2);
      const d = dx * dx + dy * dy;
      if (d < bestD) {
        bestD = d;
        hit = j;
      }
    }
    api.reset();
    if (hit === TILES[i].slot) {
      placeTile(i);
      return;
    }
    if (hit >= 0) {
      /* wrong slot */
      sfx.whoosh();
      const now = Date.now();
      if (now - lastWrongRef.current < 1500) return;
      lastWrongRef.current = now;
      sfx.fail();
      setShakeSlot(hit);
      timers.current.push(setTimeout(() => setShakeSlot(null), 700));
      onMistake({
        fa: "این شکافِ این حرف نیست؛ به کلید رمز نگاه کن",
        en: "That slot is not for this letter; check the cipher key",
      });
      return;
    }
    sfx.whoosh();
  }

  const drag0 = useDragMove((_d, api) => dropTile(0, api));
  const drag1 = useDragMove((_d, api) => dropTile(1, api));
  const drag2 = useDragMove((_d, api) => dropTile(2, api));
  const drags = [drag0, drag1, drag2];

  const hlKey = hintPulse > 0 && !done && !solved;

  return (
    <Scene bg="#242E42">
      <style>{`
        @keyframes l411-hint { 0%,100% { filter: drop-shadow(0 0 4px rgba(255,209,84,.45)); } 50% { filter: drop-shadow(0 0 14px #FFD154); } }
        @keyframes l411-no { 0%,100% { transform: translateX(0); } 25% { transform: translateX(-4px); } 60% { transform: translateX(4px); } }
        @keyframes l411-word { 0% { transform: scale(.3); opacity: 0; } 55% { transform: scale(1.25); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
        @keyframes l411-word-pulse { 0%,100% { transform: scale(1); text-shadow: 0 0 8px rgba(255,209,84,.9); } 50% { transform: scale(1.1); text-shadow: 0 0 20px #FFD154; } }
      `}</style>

      {/* spy-office scenery */}
      <div className="absolute" style={{ left: "2%", right: "2%", top: "2%", bottom: "16%" }}>
        <svg viewBox="0 0 900 460" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
          <rect x="25" y="25" width="850" height="410" rx="28" fill="#2E3A50" stroke="#1C2431" strokeWidth="6" />
          {/* faint wall dots */}
          {[
            [70, 60], [150, 44], [240, 62], [330, 48], [600, 44], [700, 60], [860, 52],
          ].map(([dx, dy], i) => (
            <circle key={`wd${i}`} cx={dx} cy={dy} r="2.6" fill="#3C4A66" />
          ))}
          {/* pinned evidence corkboard (decor, top-right) */}
          <rect x="640" y="42" width="228" height="92" rx="12" fill="#8A6D3B" stroke="#5D4037" strokeWidth="5" />
          <rect x="654" y="54" width="44" height="52" rx="5" fill="#FFFDF5" stroke="#D9C6A6" strokeWidth="2.5" transform="rotate(-4 676 80)" />
          <rect x="716" y="58" width="44" height="52" rx="5" fill="#FFFDF5" stroke="#D9C6A6" strokeWidth="2.5" transform="rotate(3 738 84)" />
          <rect x="778" y="54" width="44" height="52" rx="5" fill="#FFFDF5" stroke="#D9C6A6" strokeWidth="2.5" transform="rotate(-2 800 80)" />
          <path d="M 676 70 L 738 76 L 800 68" fill="none" stroke="#E57373" strokeWidth="2.5" />
          <circle cx="676" cy="70" r="3.4" fill="#E57373" />
          <circle cx="738" cy="76" r="3.4" fill="#E57373" />
          <circle cx="800" cy="68" r="3.4" fill="#E57373" />
          <rect x="662" y="62" width="28" height="30" rx="3" fill="#7EA8D8" transform="rotate(-4 676 77)" />
          <rect x="724" y="66" width="28" height="30" rx="3" fill="#F48FB1" transform="rotate(3 738 81)" />
          <rect x="786" y="62" width="28" height="30" rx="3" fill="#7FCB8F" transform="rotate(-2 800 77)" />
          {/* big wooden desk */}
          <rect x="40" y="120" width="820" height="310" rx="18" fill="#8D6E63" stroke="#5D4037" strokeWidth="5" />
          <rect x="40" y="120" width="820" height="14" rx="7" fill="#A98274" />
          {[180, 240, 300, 360, 420].map((y) => (
            <line key={y} x1="52" y1={y} x2="848" y2={y} stroke="#7A5F55" strokeWidth="2.5" opacity=".45" />
          ))}
          {/* desk lamp (decor, right) */}
          <g transform="translate(836 152)">
            <ellipse cx="0" cy="34" rx="26" ry="6" fill="#3E2E28" />
            <path d="M 0 32 L -6 -6" stroke="#3E2E28" strokeWidth="7" strokeLinecap="round" />
            <path d="M -6 -6 Q -22 -18 -34 -8" fill="none" stroke="#3E2E28" strokeWidth="7" strokeLinecap="round" />
            <path d="M -46 -22 L -22 -4 L -40 6 Z" fill="#FFB300" stroke="#B05A3C" strokeWidth="3" />
            <circle cx="-34" cy="-4" r="4" fill="#FFF3C4" opacity="0.9" />
          </g>
          {/* coffee cup décor */}
          <rect x="768" y="196" width="36" height="28" rx="7" fill="#FFFDF5" stroke="#B98E5A" strokeWidth="3" />
          <path d="M 804 202 Q 816 208 804 216" stroke="#B98E5A" strokeWidth="3" fill="none" />
          <path d="M 778 186 Q 775 180 779 174 M 790 186 Q 787 180 791 174" stroke="#C9C4B8" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          {/* magnifier décor lying on the desk */}
          <g transform="rotate(28 92 402)">
            <circle cx="92" cy="402" r="20" fill="rgba(214,236,255,.5)" stroke="#C9A227" strokeWidth="5" />
            <line x1="106" y1="416" x2="120" y2="430" stroke="#6D4C41" strokeWidth="9" strokeLinecap="round" />
          </g>
          {/* pencil décor */}
          <g transform="rotate(-12 744 398)">
            <rect x="714" y="394" width="52" height="9" rx="3" fill="#FFD154" stroke="#C9A227" strokeWidth="2" />
            <path d="M 766 394 L 778 398.5 L 766 403 Z" fill="#E8A26B" stroke="#C9A227" strokeWidth="2" />
          </g>
          {/* message paper strip with a washi tape */}
          <rect x="300" y="150" width="300" height="150" rx="16" fill="#FFFDF5" stroke="#B98E5A" strokeWidth="4" />
          <rect x="416" y="142" width="70" height="16" rx="4" fill="#BEE3F2" opacity="0.75" transform="rotate(-3 451 150)" />
          <path d="M 316 168 L 584 168" stroke="#E8D5B5" strokeWidth="2.5" strokeDasharray="6 6" />
        </svg>
      </div>

      {/* «read from the right» note on the paper */}
      <div className="pointer-events-none absolute" style={{ left: `${pctX(450)}%`, top: `${pctY(174)}%`, transform: "translate(-50%, -50%)", zIndex: 9 }} aria-hidden>
        <p className="text-center text-[.78rem] font-black text-[#8D6E63]" style={{ margin: 0, ...CAPTION_STYLE }} dir={fa ? "rtl" : "ltr"}>
          {fa ? "از راست بخوان" : "Read from the right"}
        </p>
      </div>

      {/* cipher key card on the desk (left) — the decode reference */}
      <div
        className="absolute rounded-2xl"
        style={{
          left: `${pctX(184)}%`,
          top: `${pctY(185)}%`,
          width: "17.5%",
          minWidth: 128,
          transform: "translate(-50%, -50%)",
          zIndex: 13,
          background: "#FFF8E7",
          border: "3px solid #C9A227",
          boxShadow: "0 4px 8px rgba(0,0,0,.25)",
          padding: 6,
          animation: hlKey ? `l411-hint 1.1s ease-in-out ${hintPulse}` : undefined,
        }}
        aria-hidden
      >
        <p className="mb-1 text-center text-[10.5px] font-black" style={{ color: "#8D6E63", margin: 0 }} dir={fa ? "rtl" : "ltr"}>
          {fa ? "کلید رمز" : "cipher key"}
        </p>
        <div className="flex flex-col" style={{ gap: 3 }}>
          <KeyRow kind="square" ch="پ" />
          <KeyRow kind="triangle" ch="د" />
          <KeyRow kind="circle" ch="ر" />
        </div>
      </div>

      {/* shape slots on the paper */}
      {SLOTS.map((s, j) => (
        <div
          key={`sl${j}`}
          ref={(el) => {
            slotRefs.current[j] = el;
          }}
          className="absolute"
          style={{
            left: `${pctX(s.x)}%`,
            top: `${pctY(SLOT_Y)}%`,
            width: "7.4%",
            minWidth: 56,
            aspectRatio: "1 / 1",
            transform: "translate(-50%, -50%)",
            zIndex: 14,
            border: "3px dashed #C9A227",
            borderRadius: 12,
            background: "rgba(255,209,84,.1)",
            animation: shakeSlot === j ? "l411-no .5s ease both" : undefined,
          }}
        >
          <div className="h-full w-full" style={{ padding: "16%", opacity: placed.some((p, i) => p && TILES[i].slot === j) ? 0.3 : 0.75 }}>
            <KeyShape kind={s.kind} />
          </div>
        </div>
      ))}

      {/* letters snapped into their slots */}
      {SLOTS.map((s, j) => {
        const tileIdx = TILES.findIndex((t) => t.slot === j);
        if (tileIdx < 0 || !placed[tileIdx]) return null;
        return (
          <div
            key={`lt${j}`}
            className="pointer-events-none absolute flex items-center justify-center"
            style={{
              left: `${pctX(s.x)}%`,
              top: `${pctY(SLOT_Y)}%`,
              width: "7.4%",
              minWidth: 56,
              aspectRatio: "1 / 1",
              transform: "translate(-50%, -50%)",
              zIndex: 16,
              animation: allPlaced ? "l411-word-pulse 1s ease-in-out infinite" : undefined,
            }}
            aria-hidden
          >
            <span
              className="font-black text-[#C9A227]"
              style={{ fontSize: "1.9rem", lineHeight: 1, animation: "pop-in .3s ease both", textShadow: "0 0 10px rgba(255,209,84,.95), 0 1px 0 #FFFDF5" }}
              dir="rtl"
            >
              {TILES[tileIdx].ch}
            </span>
          </div>
        );
      })}

      {/* the decoded word پدر glowing on the paper */}
      {allPlaced && (
        <div className="pointer-events-none absolute" style={{ left: `${pctX(450)}%`, top: `${pctY(283)}%`, transform: "translate(-50%, -50%)", zIndex: 17 }} aria-hidden>
          <span
            className="block text-center font-black text-[#C9A227]"
            style={{ fontSize: "2.3rem", lineHeight: 1, animation: "l411-word .5s ease both, l411-word-pulse 1.2s .5s ease-in-out infinite", textShadow: "0 0 14px rgba(255,209,84,.95)" }}
            dir="rtl"
          >
            پدر
          </span>
        </div>
      )}

      {/* draggable letter tiles */}
      {TILES.map((t, i) =>
        placed[i] ? null : (
          <div
            key={`tl${i}`}
            className="absolute"
            style={{ left: `${pctX(t.x)}%`, top: `${pctY(380)}%`, width: "9.5%", minWidth: 74, aspectRatio: "1 / 1", transform: "translate(-50%, -50%)", zIndex: drags[i].dragging ? 50 : 12 }}
          >
            <button
              type="button"
              ref={(el) => {
                tileRefs.current[i] = el;
              }}
              {...(solved || done ? {} : drags[i].bind)}
              disabled={solved || done}
              aria-label={fa ? t.fa : t.en}
              className="block h-full w-full border-none bg-transparent p-0"
              style={{
                transform: `translate(${drags[i].x}px, ${drags[i].y}px)`,
                transition: drags[i].dragging ? "none" : "transform .45s cubic-bezier(.3,1.4,.5,1)",
                touchAction: "none",
                cursor: drags[i].dragging ? "grabbing" : "grab",
                filter: "drop-shadow(0 3px 4px rgba(0,0,0,.3))",
              }}
            >
              <div
                className="flex h-full w-full items-center justify-center"
                style={{ background: "#FFF4DF", border: "4px solid #C9A227", borderRadius: 16, transform: `rotate(${i === 0 ? -3 : i === 1 ? 2 : -2}deg)` }}
              >
                <span className="font-black text-[#4A3660]" style={{ fontSize: "2rem", lineHeight: 1 }} dir="rtl">
                  {t.ch}
                </span>
              </div>
            </button>
          </div>
        )
      )}

      {/* celebration */}
      {done && (
        <>
          <div
            className="pointer-events-none absolute z-40 w-fit px-4 py-1.5"
            style={{ left: 0, right: 0, top: "2.5%", margin: "0 auto", width: "fit-content", background: "#FFD154", color: "#4A3660", border: "3px solid #C9A227", borderRadius: 999, animation: "pop-in .4s ease both", whiteSpace: "nowrap" }}
            role="status"
          >
            <span className="text-sm font-black" dir={fa ? "rtl" : "ltr"}>
              {fa ? "پیام رمزگشایی شد: پدر!" : "Message decoded: it reads 'father'!"}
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
