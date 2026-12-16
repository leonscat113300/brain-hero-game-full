"use client";

import React, { useEffect, useRef, useState } from "react";
import type { LevelProps } from "@/lib/game/types";
import { Scene, sfx } from "./shared";

/* ------------------------------------------------------------------ */
/* Level 406 — The Broken Window («پنجرهٔ شکسته»). DOCX:                */
/* «کدام پنجره شکسته شده است؟» — «پنجره‌ای را انتخاب کن که تکه‌های      */
/* شیشه آن داخل اتاق افتاده‌اند.»                                      */
/* Mechanic: Shards Inside Observation Tap (easy). A room with three   */
/* windows on the back wall — (150,160) (450,160) (750,160):           */
/*   window 1 INTACT (orange curtains, valance, sill plant),           */
/*   window 2 CRACKED (spiderweb cracks at (470,150)) with bright      */
/*        glass shards lying on the floor INSIDE the room at y≈410     */
/*        under it,                                                    */
/*   window 3 cracked too, but its shards are OUTSIDE: dim, drawn      */
/*        above/behind the sill line, half-hidden by the sill.         */
/* A cute detective dog with a deerstalker hat and a magnifier stands  */
/* at (290,395) (decor).                                               */
/* INTERACTION: tap window 2 → shards sparkle + gold ring,             */
/* sparkle→chime→fanfare → onSolved ~2s (onProgress 1). Tap window 1   */
/* → rate-limited mistake «این پنجره سالم است!». Tap window 3 →        */
/* «شیشه‌هایش سمت بیرون ریخته؛ دزد از داخل بوده!». Wrong taps shake    */
/* the window overlay. hintPulse → keyed gold glow on the floor shards */
/* under window 2.                                                     */
/* FULL VISUAL REBUILD: cozy room — dotted wallpaper, plank floor with */
/* round rug, deep window frames, curtains, sill plant, and a          */
/* fuller-bodied detective dog.                                        */
/* KEY SVG COORDS: windows (150,160) (450,160) (750,160), inside       */
/* shards (450,412), outside shards (735,241), dog (290,395).          */
/* DIFFERS from L402 (footprints) and L403 (statements): pure spatial  */
/* observation — WHERE the glass fell decides the answer.              */
/* ------------------------------------------------------------------ */

const pctX = (x: number) => (x / 900) * 96 + 2;
const pctY = (y: number) => (y / 460) * 82 + 2;

const WINDOWS = [
  { x: 150, fa: "پنجرهٔ پرده‌دار", en: "the curtained window" },
  { x: 450, fa: "پنجرهٔ میانی", en: "the middle window" },
  { x: 750, fa: "پنجرهٔ کناری", en: "the far window" },
];
const WIN_LABELS = [
  { fa: "پنجرهٔ اول", en: "first window" },
  { fa: "پنجرهٔ دوم", en: "second window" },
  { fa: "پنجرهٔ سوم", en: "third window" },
];
const INSIDE_SHARDS = [
  { pts: "398,420 410,402 420,420", sx: 408, sy: 424 },
  { pts: "430,412 442,398 452,414 438,418", sx: 442, sy: 418 },
  { pts: "460,418 472,404 482,420 466,422", sx: 470, sy: 424 },
  { pts: "492,412 502,402 510,416 496,418", sx: 498, sy: 418 },
];
const SPARKS = [
  { x: 405, y: 385, d: 0 },
  { x: 498, y: 380, d: 0.12 },
  { x: 450, y: 368, d: 0.24 },
  { x: 450, y: 400, d: 0.36 },
];
const CONFETTI_COLORS = ["#BEE3F2", "#FFD154", "#7CB56B", "#F48FB1"];

export default function Level406({ lang, solved, onSolved, onMistake, onProgress, hintPulse }: LevelProps) {
  const [shakeIdx, setShakeIdx] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const doneRef = useRef(false);
  const lastWrongRef = useRef(0);
  const fa = lang === "fa";

  useEffect(() => () => { timers.current.forEach(clearTimeout); }, []);

  function tapWindow(i: number) {
    if (solved || doneRef.current) return;
    if (i === 1) {
      doneRef.current = true;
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
    timers.current.push(setTimeout(() => setShakeIdx(null), 650));
    onMistake(
      i === 0
        ? { fa: "این پنجره سالم است!", en: "This window is intact!" }
        : { fa: "شیشه‌هایش سمت بیرون ریخته؛ دزد از داخل بوده!", en: "Its shards fell outside; the break came from inside!" }
    );
  }

  const hlShards = hintPulse > 0 && !done && !solved;

  return (
    <Scene bg="#F1E7DD">
      <style>{`
        @keyframes l406-hint { 0%,100% { filter: drop-shadow(0 0 3px rgba(255,209,84,.35)); opacity: .8; } 50% { filter: drop-shadow(0 0 12px #FFD154); opacity: 1; } }
        @keyframes l406-shake { 0%,100% { transform: translate(0,0); } 20% { transform: translate(-6px,2px); } 40% { transform: translate(6px,-2px); } 60% { transform: translate(-5px,-2px); } 80% { transform: translate(5px,2px); } }
        @keyframes l406-spark { 0% { transform: scale(.2) translateY(8px); opacity: 0; } 30% { transform: scale(1.25) translateY(0); opacity: 1; } 100% { transform: scale(1) translateY(-18px); opacity: 0; } }
      `}</style>

      {/* room scenery */}
      <div className="absolute" style={{ left: "2%", right: "2%", top: "2%", bottom: "16%" }}>
        <svg viewBox="0 0 900 460" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
          {/* room shell */}
          <rect x="25" y="25" width="850" height="410" rx="28" fill="#FBF3E7" stroke="#5D4037" strokeWidth="5" />
          {/* dotted wallpaper upper wall */}
          <rect x="25" y="25" width="850" height="267" rx="24" fill="#F7ECD9" />
          {[
            [80, 60], [180, 50], [280, 66], [380, 46], [580, 56], [680, 44], [780, 62], [860, 50],
            [120, 250], [330, 262], [640, 258], [850, 250],
          ].map(([dx, dy], i) => (
            <circle key={`wp${i}`} cx={dx} cy={dy} r="3.2" fill="#E3CBA4" opacity="0.75" />
          ))}
          {/* chair rail + plank floor */}
          <rect x="25" y="288" width="850" height="14" fill="#E8D5B5" />
          <rect x="25" y="302" width="850" height="10" fill="#D9C6A6" />
          <rect x="25" y="312" width="850" height="123" rx="20" fill="#D9B08C" />
          {[120, 240, 360, 480, 600, 720, 840].map((x) => (
            <line key={x} x1={x} y1="318" x2={x} y2="430" stroke="#C9A26B" strokeWidth="3" />
          ))}
          <line x1="25" y1="372" x2="875" y2="372" stroke="#C9A26B" strokeWidth="3" opacity="0.7" />
          {/* round rug */}
          <ellipse cx="450" cy="398" rx="150" ry="26" fill="#E8C9A0" opacity="0.65" />
          <ellipse cx="450" cy="398" rx="110" ry="18" fill="none" stroke="#C9A26B" strokeWidth="3" opacity="0.5" />

          {/* window frames + panes (deep wooden frames) */}
          {WINDOWS.map((w, i) => (
            <g key={`wd${i}`}>
              <rect x={w.x - 82} y="68" width="164" height="184" rx="12" fill="#7A5C48" stroke="#5D4037" strokeWidth="5" />
              <rect x={w.x - 72} y="78" width="144" height="164" rx="8" fill="#9C7B60" />
              <rect x={w.x - 64} y="86" width="128" height="148" rx="6" fill="#CFE6F5" />
              <ellipse cx={w.x - 34} cy="112" rx="16" ry="7" fill="#FFFFFF" opacity="0.7" />
              <ellipse cx={w.x + 26} cy="128" rx="12" ry="6" fill="#FFFFFF" opacity="0.6" />
              <line x1={w.x} y1="86" x2={w.x} y2="234" stroke="#9C7B60" strokeWidth="6" />
              <line x1={w.x - 64} y1="160" x2={w.x + 64} y2="160" stroke="#9C7B60" strokeWidth="6" />
            </g>
          ))}
          {/* window 1: intact, with valance + tied curtains + sill plant */}
          <g>
            <rect x="68" y="60" width="164" height="18" rx="8" fill="#E8A26B" stroke="#B05A3C" strokeWidth="3" />
            <circle cx="86" cy="80" r="5" fill="#B05A3C" />
            <circle cx="214" cy="80" r="5" fill="#B05A3C" />
            <path d="M 74 82 Q 88 150 82 244 L 102 244 Q 96 160 104 82 Z" fill="#E8A26B" stroke="#B05A3C" strokeWidth="3" />
            <path d="M 226 82 Q 212 150 218 244 L 198 244 Q 204 160 196 82 Z" fill="#E8A26B" stroke="#B05A3C" strokeWidth="3" />
            <path d="M 96 82 Q 106 130 100 190" stroke="#F3C08A" strokeWidth="3" fill="none" />
            <path d="M 118 82 Q 116 150 120 216 L 128 216 Q 126 150 128 82 Z" fill="#F3C08A" opacity="0.75" />
          </g>
          {/* window 2: spiderweb cracks (shards inside, below) */}
          <g stroke="#E8F4FB" strokeWidth="2.5" fill="none" strokeLinecap="round">
            <path d="M 470 150 L 452 118 L 436 104" />
            <path d="M 470 150 L 494 120 L 508 106" />
            <path d="M 470 150 L 442 178 L 420 198" />
            <path d="M 470 150 L 496 178 L 514 196" />
            <path d="M 470 150 L 470 108" />
            <path d="M 470 150 L 506 152" />
          </g>
          <circle cx="470" cy="150" r="3.5" fill="#E8F4FB" />
          {/* window 3: cracks + dim shards OUTSIDE, half-hidden by the sill */}
          <g stroke="#E8F4FB" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.9">
            <path d="M 738 150 L 720 118 L 706 104" />
            <path d="M 738 150 L 760 122 L 774 108" />
            <path d="M 738 150 L 716 180 L 700 196" />
            <path d="M 738 150 L 762 180 L 778 198" />
            <path d="M 738 150 L 738 108" />
          </g>
          <g fill="#BEE3F2" stroke="#7FB3D5" strokeWidth="2" opacity="0.5">
            <polygon points="706,236 716,228 722,240 712,252" />
            <polygon points="730,232 740,224 746,236 736,248" />
            <polygon points="756,238 764,232 770,242 760,250" />
          </g>
          {/* sills (drawn after window-3 shards so they peek from behind) */}
          {WINDOWS.map((w, i) => (
            <g key={`sl${i}`}>
              <rect x={w.x - 90} y="248" width="180" height="16" rx="6" fill="#6D4C41" stroke="#5D4037" strokeWidth="2.5" />
              <rect x={w.x - 82} y="264" width="164" height="7" rx="3" fill="#5D4037" opacity="0.5" />
            </g>
          ))}
          {/* little plant on the first sill */}
          <g transform="translate(96 232)">
            <path d="M -12 16 L 12 16 L 8 32 L -8 32 Z" fill="#C96F4A" stroke="#9E5436" strokeWidth="2.5" />
            <path d="M 0 16 Q -10 2 -14 -6 M 0 16 Q 0 -2 2 -10 M 0 16 Q 10 4 14 -4" fill="none" stroke="#4E9B5F" strokeWidth="3" strokeLinecap="round" />
            <circle cx="-14" cy="-8" r="4" fill="#7CB56B" />
            <circle cx="2" cy="-12" r="4" fill="#7CB56B" />
            <circle cx="14" cy="-6" r="4" fill="#7CB56B" />
          </g>
          {/* bright glass shards INSIDE the room, under window 2 */}
          <g>
            {INSIDE_SHARDS.map((s, k) => (
              <ellipse key={`sh${k}`} cx={s.sx} cy={s.sy} rx="13" ry="4" fill="rgba(93,64,55,.12)" />
            ))}
            {INSIDE_SHARDS.map((s, k) => (
              <polygon key={`sg${k}`} points={s.pts} fill="#BEE3F2" stroke="#7FB3D5" strokeWidth="2.5" strokeLinejoin="round" />
            ))}
            <path d="M 406 412 L 411 406 M 444 410 L 448 404 M 466 416 L 472 408" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
          </g>
          {/* detective dog with deerstalker + magnifier (decor) */}
          <g>
            <ellipse cx="290" cy="428" rx="38" ry="6" fill="rgba(93,64,55,.16)" />
            {/* tail */}
            <path d="M 252 398 Q 238 390 240 378 Q 252 382 258 394 Z" fill="#B98E5A" stroke="#8D6E63" strokeWidth="3" />
            {/* body */}
            <ellipse cx="285" cy="402" rx="33" ry="20" fill="#C89B6E" stroke="#8D6E63" strokeWidth="3.5" />
            {/* legs + paws */}
            <rect x="262" y="414" width="9" height="12" rx="4" fill="#B98E5A" stroke="#8D6E63" strokeWidth="2.5" />
            <rect x="300" y="414" width="9" height="12" rx="4" fill="#B98E5A" stroke="#8D6E63" strokeWidth="2.5" />
            <ellipse cx="266" cy="427" rx="7" ry="4" fill="#A9825B" />
            <ellipse cx="304" cy="427" rx="7" ry="4" fill="#A9825B" />
            {/* head + ears */}
            <circle cx="322" cy="374" r="19" fill="#C89B6E" stroke="#8D6E63" strokeWidth="3.5" />
            <path d="M 306 358 Q 298 372 306 382 Q 314 374 312 360 Z" fill="#8D6E63" stroke="#5D4037" strokeWidth="2.5" />
            <path d="M 338 360 Q 346 374 338 382 Q 331 374 333 361 Z" fill="#8D6E63" stroke="#5D4037" strokeWidth="2.5" />
            {/* deerstalker hat */}
            <path d="M 304 356 Q 322 340 340 356 L 340 362 Q 322 352 304 362 Z" fill="#5D4037" />
            <ellipse cx="322" cy="352" rx="20" ry="7" fill="#6D4C41" stroke="#4E342E" strokeWidth="2.5" />
            <circle cx="322" cy="346" r="3" fill="#E57373" />
            {/* snout + face */}
            <ellipse cx="330" cy="382" rx="9" ry="6.5" fill="#E8C9A0" stroke="#8D6E63" strokeWidth="2" />
            <circle cx="336" cy="380" r="2.6" fill="#4E342E" />
            <circle cx="314" cy="374" r="2.4" fill="#4E342E" />
            <circle cx="327" cy="374" r="2.4" fill="#4E342E" />
            <path d="M 318 386 Q 323 390 328 386" stroke="#4E342E" strokeWidth="2" fill="none" strokeLinecap="round" />
            <circle cx="308" cy="382" r="2.6" fill="#F8BBD0" opacity="0.8" />
            {/* magnifier in the paw */}
            <circle cx="348" cy="402" r="10" fill="rgba(207,230,245,.55)" stroke="#607D8B" strokeWidth="3" />
            <line x1="354" y1="410" x2="362" y2="420" stroke="#5D4037" strokeWidth="4" strokeLinecap="round" />
          </g>
        </svg>
      </div>

      {/* hint: pulsing gold glow on the inside floor shards */}
      {hlShards && (
        <div
          key={`hint${hintPulse}`}
          className="pointer-events-none absolute"
          style={{
            left: `${pctX(450)}%`,
            top: `${pctY(412)}%`,
            width: "18%",
            minWidth: 120,
            height: "13%",
            minHeight: 46,
            transform: "translate(-50%, -50%)",
            zIndex: 12,
            border: "3px dashed #FFD154",
            borderRadius: 14,
            background: "rgba(255,209,84,.14)",
            animation: "l406-hint 1.1s ease-in-out 2",
          }}
          aria-hidden
        />
      )}

      {/* gold ring on the broken window when solved */}
      {done && (
        <div
          className="pointer-events-none absolute"
          style={{ left: `${pctX(450)}%`, top: `${pctY(160)}%`, width: "19%", minWidth: 120, height: "44%", transform: "translate(-50%, -50%)", zIndex: 14, border: "4px solid #FFD154", borderRadius: 18, background: "rgba(255,209,84,.12)", filter: "drop-shadow(0 0 12px #FFD154)", animation: "pop-in .4s ease both" }}
          aria-hidden
        />
      )}

      {/* the three window tap zones */}
      {WINDOWS.map((w, i) => (
        <button
          key={`wb${i}`}
          type="button"
          aria-label={fa ? WIN_LABELS[i].fa : WIN_LABELS[i].en}
          onClick={() => tapWindow(i)}
          disabled={solved || done}
          className="absolute border-none bg-transparent p-0"
          style={{
            left: `${pctX(w.x)}%`,
            top: `${pctY(160)}%`,
            width: "18%",
            minWidth: 112,
            height: "42%",
            minHeight: 120,
            transform: "translate(-50%, -50%)",
            zIndex: 16,
            cursor: solved || done ? "default" : "pointer",
            borderRadius: 16,
            border: shakeIdx === i ? "4px solid rgba(239,83,80,.55)" : undefined,
            background: shakeIdx === i ? "rgba(255,205,210,.25)" : undefined,
            animation: shakeIdx === i ? "l406-shake .55s ease both" : undefined,
          }}
        />
      ))}

      {/* sparkles over the inside shards on solve */}
      {done &&
        SPARKS.map((p, k) => (
          <svg
            key={`sp${k}`}
            viewBox="0 0 20 20"
            className="pointer-events-none absolute z-30 w-[2.2%]"
            style={{ left: `${pctX(p.x)}%`, top: `${pctY(p.y)}%`, animation: `l406-spark 1s ${p.d}s ease both` }}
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
            style={{ left: 0, right: 0, top: "2.5%", margin: "0 auto", width: "fit-content", background: "#FFD154", color: "#4A3660", border: "3px solid #C9A227", borderRadius: 999, animation: "pop-in .4s ease both", whiteSpace: "nowrap" }}
            role="status"
          >
            <span className="text-sm font-black" dir={fa ? "rtl" : "ltr"}>
              {fa ? "پنجرهٔ شکسته پیدا شد!" : "Found the broken window!"}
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
