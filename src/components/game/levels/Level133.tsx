"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { LevelProps } from "@/lib/game/types";
import { Scene, Pulse, sfx } from "./shared";

/* ------------------------------------------------------------------ */
/* Level 133 — Which Animal Is Bigger? A mouse, a cat and an elephant  */
/* are painted deceptively equal on the stage, but the back lamp casts */
/* their TRUE sizes on the wall: tiny mouse, medium cat, giant ele-    */
/* phant with trunk. Tap the elephant: real sizes pop in, the elephant */
/* grows huge and the level is solved.                                 */
/* ------------------------------------------------------------------ */

function MouseSvg() {
  return (
    <svg viewBox="0 0 100 100" className="block h-full w-full" aria-hidden>
      {/* outlined tail */}
      <path d="M76 72 Q92 66 90 46" fill="none" stroke="#3B2E5A" strokeWidth="4" strokeLinecap="round" />
      <path d="M76 72 Q90 66 88 48" fill="none" stroke="#FFB3C1" strokeWidth="2.2" strokeLinecap="round" />
      {/* ears (behind head) */}
      <circle cx="22" cy="28" r="9" fill="#D8D2E4" stroke="#3B2E5A" strokeWidth="4" />
      <circle cx="42" cy="26" r="9" fill="#D8D2E4" stroke="#3B2E5A" strokeWidth="4" />
      <circle cx="22" cy="28" r="4" fill="#FFB3C1" />
      <circle cx="42" cy="26" r="4" fill="#FFB3C1" />
      {/* body + belly */}
      <ellipse cx="52" cy="64" rx="27" ry="21" fill="#C9C2D8" stroke="#3B2E5A" strokeWidth="4.5" />
      <ellipse cx="55" cy="68" rx="14" ry="10" fill="#DCDCE6" />
      {/* head */}
      <circle cx="32" cy="42" r="15" fill="#D8D2E4" stroke="#3B2E5A" strokeWidth="4.5" />
      {/* feet */}
      <ellipse cx="44" cy="87" rx="7" ry="4" fill="#FFB3C1" stroke="#3B2E5A" strokeWidth="3" />
      <ellipse cx="62" cy="87" rx="7" ry="4" fill="#FFB3C1" stroke="#3B2E5A" strokeWidth="3" />
      {/* face */}
      <circle cx="27" cy="42" r="2.8" fill="#3B2E5A" />
      <circle cx="38" cy="42" r="2.8" fill="#3B2E5A" />
      <circle cx="20" cy="47" r="2.6" fill="#FF6B81" stroke="#3B2E5A" strokeWidth="1.6" />
      <path d="M24 52 Q28 55 33 52" fill="none" stroke="#3B2E5A" strokeWidth="2.2" strokeLinecap="round" />
      {/* whiskers */}
      <path d="M22 50 L12 48 M22 54 L13 56" stroke="#3B2E5A" strokeWidth="2" strokeLinecap="round" />
      <path d="M40 50 L50 48 M40 54 L49 56" stroke="#3B2E5A" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function CatSvg() {
  /* complete side-profile cat redraw: full body with back haunch, front
     paws, striped tail wrapped around, detailed head with inner ears,
     muzzle, whiskers and stripes — all strokes share the game's ink style */
  return (
    <svg viewBox="0 0 100 100" className="block h-full w-full" aria-hidden>
      {/* tail wrapped around the front */}
      <path d="M74 84 Q92 82 92 62 Q92 50 82 50" fill="none" stroke="#3B2E5A" strokeWidth="9" strokeLinecap="round" />
      <path d="M74 84 Q92 82 92 62 Q92 50 82 50" fill="none" stroke="#FF9E5E" strokeWidth="4.6" strokeLinecap="round" />
      <circle cx="82" cy="50" r="3.4" fill="#FFF3D6" stroke="#3B2E5A" strokeWidth="2.4" />
      {/* back haunch */}
      <ellipse cx="66" cy="66" rx="21" ry="19" fill="#FF9E5E" stroke="#3B2E5A" strokeWidth="4.5" />
      {/* chest/body */}
      <path d="M36 88 Q30 62 42 48 Q52 38 62 44 Q72 50 70 66 Q68 82 62 88 Z" fill="#FF9E5E" stroke="#3B2E5A" strokeWidth="4.5" strokeLinejoin="round" />
      {/* belly patch */}
      <ellipse cx="52" cy="76" rx="12" ry="10" fill="#FFC494" />
      {/* back paw */}
      <ellipse cx="66" cy="89" rx="10" ry="5" fill="#FFC494" stroke="#3B2E5A" strokeWidth="3" />
      {/* front paws */}
      <ellipse cx="40" cy="90" rx="9" ry="4.6" fill="#FFC494" stroke="#3B2E5A" strokeWidth="3" />
      <ellipse cx="52" cy="91" rx="9" ry="4.6" fill="#FFC494" stroke="#3B2E5A" strokeWidth="3" />
      {/* stripes on the back */}
      <path d="M64 50 Q68 56 66 62 M70 56 Q73 62 71 68" fill="none" stroke="#E89B2E" strokeWidth="3" strokeLinecap="round" />
      {/* ears (outer + inner) */}
      <path d="M30 26 L24 6 L44 16 Z" fill="#FFB27A" stroke="#3B2E5A" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M50 12 L58 2 L64 20 Z" fill="#FFB27A" stroke="#3B2E5A" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M31 21 L28 11 L38 16.5 Z" fill="#FF6B81" opacity="0.6" />
      <path d="M53 13 L58 7 L60 17 Z" fill="#FF6B81" opacity="0.6" />
      {/* head */}
      <circle cx="42" cy="34" r="18" fill="#FFB27A" stroke="#3B2E5A" strokeWidth="4.5" />
      {/* forehead stripes */}
      <path d="M42 18 L42 24 M36 19 L37 24 M48 19 L47 24" stroke="#E89B2E" strokeWidth="2.6" strokeLinecap="round" />
      {/* muzzle */}
      <ellipse cx="42" cy="42" rx="10" ry="7" fill="#FFC494" />
      {/* eyes */}
      <ellipse cx="34" cy="33" rx="3" ry="3.6" fill="#3B2E5A" />
      <ellipse cx="35.2" cy="31.8" rx="1" ry="1.2" fill="#FAFAFA" />
      <ellipse cx="48" cy="33" rx="3" ry="3.6" fill="#3B2E5A" />
      <ellipse cx="49.2" cy="31.8" rx="1" ry="1.2" fill="#FAFAFA" />
      {/* nose + mouth */}
      <path d="M39 39 L45 39 L42 43 Z" fill="#FF6B81" stroke="#3B2E5A" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M42 43 L42 46 M42 46 Q38 49 35 46 M42 46 Q46 49 49 46" fill="none" stroke="#3B2E5A" strokeWidth="2" strokeLinecap="round" />
      {/* whiskers */}
      <path d="M28 40 L16 37 M29 44 L17 45 M56 40 L68 37 M55 44 L67 45" stroke="#3B2E5A" strokeWidth="2" strokeLinecap="round" />
      {/* blush */}
      <circle cx="29" cy="41" r="2.4" fill="#FF9FB2" opacity="0.8" />
      <circle cx="55" cy="41" r="2.4" fill="#FF9FB2" opacity="0.8" />
    </svg>
  );
}

function ElephantSvg() {
  /* complete side-profile elephant redraw: barrel body, four column legs
     with toenails, big flappy ear, domed head, long curled trunk with
     rings, white tusk, tail with tuft — nothing cropped, nothing partial */
  return (
    <svg viewBox="0 0 100 100" className="block h-full w-full" aria-hidden>
      {/* tail with tuft */}
      <path d="M86 52 Q95 60 92 74" fill="none" stroke="#3B2E5A" strokeWidth="5" strokeLinecap="round" />
      <path d="M86 52 Q95 60 92 74" fill="none" stroke="#A6A0C3" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="92" cy="76" r="2.6" fill="#3B2E5A" />
      {/* far legs */}
      <rect x="42" y="66" width="12" height="28" rx="6" fill="#918BB1" stroke="#3B2E5A" strokeWidth="4" />
      <rect x="70" y="66" width="12" height="28" rx="6" fill="#918BB1" stroke="#3B2E5A" strokeWidth="4" />
      {/* body */}
      <ellipse cx="60" cy="52" rx="30" ry="24" fill="#A6A0C3" stroke="#3B2E5A" strokeWidth="4.5" />
      {/* near legs */}
      <rect x="36" y="68" width="13" height="27" rx="6" fill="#A6A0C3" stroke="#3B2E5A" strokeWidth="4" />
      <rect x="66" y="68" width="13" height="27" rx="6" fill="#A6A0C3" stroke="#3B2E5A" strokeWidth="4" />
      {/* toenails */}
      <ellipse cx="40" cy="95" rx="4" ry="2" fill="#DCDCE6" stroke="#3B2E5A" strokeWidth="1.6" />
      <ellipse cx="72" cy="95" rx="4" ry="2" fill="#DCDCE6" stroke="#3B2E5A" strokeWidth="1.6" />
      <ellipse cx="45" cy="93" rx="3.4" ry="1.7" fill="#DCDCE6" stroke="#3B2E5A" strokeWidth="1.4" opacity="0.8" />
      {/* back shading */}
      <ellipse cx="66" cy="60" rx="16" ry="9" fill="#B5B0CF" opacity="0.9" />
      {/* head */}
      <circle cx="28" cy="36" r="20" fill="#B5B0CF" stroke="#3B2E5A" strokeWidth="4.5" />
      {/* big ear */}
      <ellipse cx="40" cy="36" rx="13" ry="16" fill="#C4BFDA" stroke="#3B2E5A" strokeWidth="3.5" />
      <ellipse cx="41" cy="36" rx="8" ry="11" fill="#918BB1" opacity="0.6" />
      {/* trunk: outlined, curled, with segment rings */}
      <path d="M14 44 Q6 58 12 74 Q16 86 28 88 Q36 89 38 84" fill="none" stroke="#3B2E5A" strokeWidth="11" strokeLinecap="round" />
      <path d="M14 44 Q6 58 12 74 Q16 86 28 88 Q36 89 38 84" fill="none" stroke="#A6A0C3" strokeWidth="6" strokeLinecap="round" />
      <path d="M11 62 Q16 63 19 61 M13 74 Q18 75 21 73" stroke="#8B85AB" strokeWidth="2" strokeLinecap="round" fill="none" />
      {/* tusk */}
      <path d="M20 52 Q26 62 36 62" fill="none" stroke="#FAFAFA" strokeWidth="4.4" strokeLinecap="round" />
      <path d="M20 52 Q26 62 36 62" fill="none" stroke="#3B2E5A" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
      {/* eye + brow + smile */}
      <circle cx="25" cy="30" r="3.2" fill="#3B2E5A" />
      <circle cx="26.2" cy="28.8" r="1.1" fill="#FAFAFA" />
      <path d="M18 24 Q21 22 25 23" fill="none" stroke="#3B2E5A" strokeWidth="2" strokeLinecap="round" />
      <path d="M24 40 Q28 43 33 41" fill="none" stroke="#3B2E5A" strokeWidth="2.4" strokeLinecap="round" />
      {/* blush */}
      <circle cx="18" cy="36" r="3" fill="#FF9FB2" opacity="0.75" />
    </svg>
  );
}

/** silhouette shadow of each animal (true size) */
function ShadowSvg({ kind }: { kind: "mouse" | "cat" | "elephant" }) {
  const fill = "#3B2E5A";
  if (kind === "mouse")
    return (
      <svg viewBox="0 0 60 40" className="block h-full w-full" aria-hidden>
        <ellipse cx="30" cy="28" rx="16" ry="10" fill={fill} />
        <circle cx="16" cy="20" r="8" fill={fill} />
        <path d="M46 30 Q56 26 52 18" fill="none" stroke={fill} strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  if (kind === "cat")
    return (
      <svg viewBox="0 0 80 60" className="block h-full w-full" aria-hidden>
        <ellipse cx="42" cy="42" rx="24" ry="16" fill={fill} />
        <circle cx="22" cy="24" r="12" fill={fill} />
        <path d="M14 14 L18 4 L25 12 Z M30 10 L37 4 L38 15 Z" fill={fill} />
        <path d="M66 50 Q78 44 74 32" fill="none" stroke={fill} strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  return (
    <svg viewBox="0 0 160 100" className="block h-full w-full" aria-hidden>
      <ellipse cx="92" cy="72" rx="52" ry="24" fill={fill} />
      <circle cx="42" cy="42" r="24" fill={fill} />
      <ellipse cx="34" cy="38" rx="12" ry="16" fill={fill} />
      <path d="M26 62 Q24 82 38 92 Q46 96 52 92" fill="none" stroke={fill} strokeWidth="8" strokeLinecap="round" />
      <path d="M20 58 Q18 78 32 90" fill="none" stroke={fill} strokeWidth="8" strokeLinecap="round" />
    </svg>
  );
}

function LampSvg() {
  return (
    <svg viewBox="0 0 80 120" className="block h-full w-full" aria-hidden>
      <path d="M40 6 L66 44 L14 44 Z" fill="#FFD154" stroke="#3B2E5A" strokeWidth="4.5" strokeLinejoin="round" />
      <rect x="34" y="44" width="12" height="60" rx="6" fill="#C9C2D8" stroke="#3B2E5A" strokeWidth="4" />
      <ellipse cx="40" cy="110" rx="22" ry="8" fill="#B5B0CF" stroke="#3B2E5A" strokeWidth="4" />
    </svg>
  );
}

export default function Level133({ lang, solved, onSolved, onMistake, onProgress, hintPulse }: LevelProps) {
  const [reveal, setReveal] = useState(false);
  const [shake, setShake] = useState(false);
  const doneRef = useRef(false);
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const wrongPick = useCallback(() => {
    if (solved || reveal) return;
    sfx.boing();
    setShake(true);
    onMistake({
      fa: "اندازهٔ ظاهری فریب می‌دهد؛ به سایه‌ها نگاه کن!",
      en: "Looks can deceive; compare the shadows!",
    });
    timers.current.push(setTimeout(() => setShake(false), 480));
  }, [solved, reveal, onMistake]);

  const pickElephant = useCallback(() => {
    if (solved || reveal || doneRef.current) return;
    doneRef.current = true;
    sfx.fanfare();
    setReveal(true);
    onProgress(1);
    timers.current.push(setTimeout(() => onSolved(), 1500));
  }, [solved, reveal, onProgress, onSolved]);

  const shadowW = (kind: "mouse" | "cat" | "elephant") =>
    kind === "elephant" ? (reveal ? "46%" : "42%") : kind === "cat" ? (reveal ? "20%" : "24%") : reveal ? "10%" : "16%";

  return (
    <Scene bg="linear-gradient(180deg,#FFF3D6 0%,#FDEEDC 100%)">
      {/* back wall = shadow screen */}
      <div dir="ltr" className="absolute inset-x-[4%] top-[6%] h-[46%] rounded-2xl border-[3px] border-[#3B2E5A] bg-[#FFFBEF]">
        {/* light rays from the lamp */}
        <svg viewBox="0 0 300 140" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
          <path d="M300 10 L10 130 L300 130 Z" fill="#FFD154" opacity="0.22" />
        </svg>

        {/* the three true-size shadows */}
        <div className="absolute bottom-[8%] left-[8%] h-[26%]" style={{ width: shadowW("mouse"), transition: "width .8s ease" }}>
          <Pulse active={hintPulse > 0 && !solved && !reveal} className="h-full w-full">
            <ShadowSvg kind="mouse" />
          </Pulse>
        </div>
        <div className="absolute bottom-[8%] left-[33%] h-[38%]" style={{ width: shadowW("cat"), transition: "width .8s ease" }}>
          <ShadowSvg kind="cat" />
        </div>
        <div className="absolute bottom-[8%] left-[58%] h-[80%]" style={{ width: shadowW("elephant"), transition: "width .8s ease" }}>
          <Pulse active={hintPulse > 0 && !solved && !reveal} className="h-full w-full">
            <ShadowSvg kind="elephant" />
          </Pulse>
        </div>
      </div>

      {/* lamp on the right, shining at the wall */}
      <div className="absolute right-[2%] top-[4%] w-[13%]" style={{ animation: "breathe 3s ease-in-out infinite" }}>
        <LampSvg />
      </div>

      {/* stage floor */}
      <svg viewBox="0 0 400 60" preserveAspectRatio="none" className="absolute bottom-0 left-0 h-[22%] w-full" aria-hidden>
        <rect x="0" y="12" width="400" height="48" fill="#E8B96B" />
        <rect x="0" y="12" width="400" height="10" rx="5" fill="#D9A05B" />
        <rect x="0" y="12" width="400" height="10" rx="5" fill="none" stroke="#3B2E5A" strokeWidth="3.4" />
      </svg>

      {/* the three animals — drawn deceptively equal */}
      <button
        type="button"
        onClick={wrongPick}
        disabled={solved || reveal}
        aria-label={lang === "fa" ? "موش" : "mouse"}
        className="absolute bottom-[10%] left-[7%] w-[22%]"
        style={{ animation: shake ? "shake-hard .45s ease-in-out" : undefined, transform: reveal ? "scale(.5)" : undefined, transition: "transform .8s ease" }}
      >
        <MouseSvg />
      </button>
      <button
        type="button"
        onClick={wrongPick}
        disabled={solved || reveal}
        aria-label={lang === "fa" ? "گربه" : "cat"}
        className="absolute bottom-[9%] left-[36%] w-[24%]"
        style={{ animation: shake ? "shake-hard .45s ease-in-out" : undefined, transform: reveal ? "scale(.55)" : undefined, transition: "transform .8s ease" }}
      >
        <CatSvg />
      </button>
      <button
        type="button"
        onClick={pickElephant}
        disabled={solved || reveal}
        aria-label={lang === "fa" ? "فیل" : "elephant"}
        className="absolute bottom-[8%] left-[68%] w-[26%]"
        style={{
          animation: reveal ? "breathe 1.2s ease-in-out infinite" : undefined,
          transform: reveal ? "scale(1.65) translateY(6%)" : undefined,
          transition: "transform .8s cubic-bezier(.34,1.56,.64,1)",
          transformOrigin: "bottom center",
        }}
      >
        <ElephantSvg />
      </button>

      {/* celebration stars */}
      {reveal &&
        [
          { l: "30%", t: "58%" },
          { l: "62%", t: "30%" },
          { l: "80%", t: "62%" },
        ].map((p, i) => (
          <svg key={i} viewBox="0 0 24 24" className="pointer-events-none absolute z-30 w-[6%]" style={{ left: p.l, top: p.t, animation: `star-pop .7s ${i * 0.18}s ease-out both` }} aria-hidden>
            <path d="M12 2 L14.6 8.6 L21.5 9.2 L16.2 13.8 L17.9 20.6 L12 17 L6.1 20.6 L7.8 13.8 L2.5 9.2 L9.4 8.6 Z" fill="#FFD154" stroke="#3B2E5A" strokeWidth="1.6" />
          </svg>
        ))}
    </Scene>
  );
}
