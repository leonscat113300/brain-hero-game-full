"use client";

import { useRef, useState } from "react";
import type { LevelProps } from "@/lib/game/types";
import { Scene, sfx } from "./shared";

/* ------------------------------------------------------------------ */
/* Level 205 — The Right Pipe. DOCX: کدام لوله به ظرف اصلی متصل است؟   */
/* / مشاهده. A main tank feeds three pipes toward three jars (blue,    */
/* yellow, green). The blue and green pipes are broken midway (gap +   */
/* valve block); only the yellow pipe runs unbroken. Tapping the jar   */
/* fed by the unbroken pipe wins; the other jars are mistakes.         */
/* ------------------------------------------------------------------ */

type JarId = "blue" | "yellow" | "green";

const JARS: Array<{ id: JarId; fa: string; en: string; fill: string; left: number }> = [
  { id: "blue", fa: "آبی", en: "blue", fill: "#4DD0E1", left: 15 },
  { id: "yellow", fa: "زرد", en: "yellow", fill: "#FFD154", left: 41 },
  { id: "green", fa: "سبز", en: "green", fill: "#AED581", left: 74 },
];

export default function Level205({ lang, solved, onSolved, onMistake, onProgress, hintPulse }: LevelProps) {
  const [chosen, setChosen] = useState<JarId | null>(null);
  const [done, setDone] = useState(false);
  const [flowFill, setFlowFill] = useState(false);
  const [wrongJar, setWrongJar] = useState<JarId | null>(null);
  const doneRef = useRef(false);
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const fa = lang === "fa";

  const pick = (id: JarId) => {
    if (solved || doneRef.current || chosen) return;
    if (id === "yellow") {
      doneRef.current = true;
      setChosen("yellow");
      sfx.unlock();
      onProgress(0.6);
      timers.current.push(setTimeout(() => setFlowFill(true), 500));
      timers.current.push(setTimeout(() => sfx.sparkle(), 1100));
      timers.current.push(setTimeout(() => sfx.fanfare(), 1500));
      timers.current.push(
        setTimeout(() => {
          onProgress(1);
          setDone(true);
          onSolved();
        }, 2200)
      );
      return;
    }
    sfx.fail();
    setWrongJar(id);
    timers.current.push(setTimeout(() => setWrongJar(null), 700));
    onMistake({
      fa: "لولهٔ این ظرف وسط راه قطع شده است؛ مسیر سالم را پیدا کن!",
      en: "That jar's pipe is broken midway — find the unbroken path!",
    });
  };

  return (
    <Scene bg="linear-gradient(180deg,#E7F4F2 0%,#D5EAE6 100%)">
      {/* main tank */}
      <div className="absolute" style={{ left: "8%", top: "4%", width: "26%" }} aria-hidden>
        <svg viewBox="0 0 110 110" className="block w-full">
          <rect x="15" y="8" width="80" height="70" rx="18" fill="#B2DFDB" stroke="#3B2E5A" strokeWidth="3.2" />
          <rect x="25" y="30" width="60" height="38" rx="10" fill="#4DD0E1" opacity="0.75" />
          <path d="M28 34 q14 8 27 0 q14 -8 27 0" fill="none" stroke="#3B2E5A" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="42" y="0" width="26" height="10" rx="5" fill="#78909C" stroke="#3B2E5A" strokeWidth="2.6" />
          <text x="55" y="96" textAnchor="middle" fontSize="12" fontWeight="900" fill="#3B2E5A">
            {fa ? "ظرف اصلی" : "main tank"}
          </text>
        </svg>
      </div>

      {/* the three pipes + jars */}
      <svg viewBox="0 0 500 240" preserveAspectRatio="none" className="absolute inset-x-0" style={{ top: "18%", height: "56%" }} aria-hidden>
        {/* blue pipe: breaks midway */}
        <path d="M95 30 Q95 60 95 78 L110 92 Q120 100 120 112" fill="none" stroke="#3B2E5A" strokeWidth="13" strokeLinecap="round" />
        <path d="M95 30 Q95 60 95 78 L110 92 Q118 99 119 108" fill="none" stroke="#4DD0E1" strokeWidth="7" strokeLinecap="round" />
        <rect x="104" y="118" width="32" height="16" rx="7" fill="#EF5350" stroke="#3B2E5A" strokeWidth="2.6" transform="rotate(-12 120 126)" />
        {/* green pipe: breaks midway */}
        <path d="M95 30 Q130 40 220 52 Q300 62 380 66 L400 76 Q416 86 416 100" fill="none" stroke="#3B2E5A" strokeWidth="13" strokeLinecap="round" />
        <path d="M95 30 Q130 40 220 52 Q300 62 380 66 L400 76 Q414 84 415 94" fill="none" stroke="#AED581" strokeWidth="7" strokeLinecap="round" />
        <circle cx="418" cy="112" r="0.1" />
        <rect x="402" y="112" width="34" height="16" rx="7" fill="#EF5350" stroke="#3B2E5A" strokeWidth="2.6" transform="rotate(10 419 120)" />
        {/* yellow pipe: unbroken all the way */}
        <path d="M95 30 Q160 26 250 30 Q330 34 250 96 L250 128" fill="none" stroke="#3B2E5A" strokeWidth="13" strokeLinecap="round" />
        <path d="M95 30 Q160 26 250 30 Q330 34 250 96 L250 132" fill="none" stroke="#FFD154" strokeWidth="7" strokeLinecap="round" />
        {flowFill && (
          <circle r="7" fill="#FFF8F0" stroke="#3B2E5A" strokeWidth="2">
            <animateMotion dur="1.1s" fill="freeze" path="M95 30 Q160 26 250 30 Q330 34 250 96 L250 132" />
          </circle>
        )}
      </svg>

      {/* jars (tap targets) */}
      {JARS.map((j) => (
        <button
          key={j.id}
          onClick={() => pick(j.id)}
          disabled={solved || !!chosen}
          aria-label={fa ? `ظرف ${j.fa}` : `${j.en} jar`}
          className="absolute block cursor-pointer"
          style={{
            left: `${j.left}%`,
            bottom: "6%",
            width: "17%",
            animation: wrongJar === j.id ? "shake-hard .5s ease" : undefined,
            filter: j.id === "yellow" && hintPulse > 0 && !solved ? "drop-shadow(0 0 12px #FFD154)" : undefined,
          }}
        >
          <svg viewBox="0 0 70 80" className="block w-full" aria-hidden>
            <rect x="10" y="14" width="50" height="62" rx="12" fill={j.fill} stroke="#3B2E5A" strokeWidth="3.2" />
            <rect x="18" y="26" width="34" height="38" rx="8" fill="#FFFFFF" opacity="0.35" />
            <rect x="14" y="4" width="42" height="12" rx="6" fill={chosen === j.id || (done && j.id === "yellow") ? "#4CAF50" : "#78909C"} stroke="#3B2E5A" strokeWidth="2.8" />
            {done && j.id === "yellow" && (
              <>
                <rect x="18" y="26" width="34" height="38" rx="8" fill="#FFF8F0" opacity="0.8" style={{ animation: "pop-in .4s ease both" }} />
                <path d="M35 58 L39 66 L31 66 Z" fill="#4CAF50" />
              </>
            )}
          </svg>
          {wrongJar === j.id && (
            <span className="absolute -top-5 left-1/2 -translate-x-1/2 rounded-full bg-white px-2 py-0.5 text-[10px] font-black text-[#3B2E5A]" style={{ border: "2.5px solid #3B2E5A", whiteSpace: "nowrap" }} aria-hidden>
              {fa ? "قطع شده!" : "broken!"}
            </span>
          )}
        </button>
      ))}

      {/* chemist helper */}
      <div className="absolute" style={{ right: "4%", top: "6%", width: "15%" }} aria-hidden>
        <svg viewBox="0 0 90 138" className="block w-full">
          {/* ground shadow */}
          <ellipse cx="45" cy="132" rx="24" ry="4.5" fill="#3B2E5A" opacity="0.14" />
          {/* legs + shoes */}
          <path d="M37 92 L37 124 M53 92 L53 124" stroke="#3B2E5A" strokeWidth="7.5" strokeLinecap="round" />
          <path d="M37 92 L37 122 M53 92 L53 122" stroke="#33205E" strokeWidth="4.4" strokeLinecap="round" />
          <ellipse cx="35.5" cy="127" rx="8" ry="4.6" fill="#EF6C00" stroke="#3B2E5A" strokeWidth="3" />
          <ellipse cx="54.5" cy="127" rx="8" ry="4.6" fill="#EF6C00" stroke="#3B2E5A" strokeWidth="3" />
          {/* cream tunic with belt + pocket */}
          <rect x="28" y="48" width="34" height="46" rx="13" fill="#FFF3E0" stroke="#3B2E5A" strokeWidth="4" />
          <path d="M28 62 L62 62" stroke="#3B2E5A" strokeWidth="2.2" opacity="0.4" />
          <rect x="44" y="68" width="12" height="10" rx="3" fill="#FFE0B2" stroke="#3B2E5A" strokeWidth="2.2" />
          {/* head */}
          <circle cx="45" cy="26" r="18" fill="#FFD9B3" stroke="#3B2E5A" strokeWidth="4.5" />
          {/* orange hair */}
          <path d="M27 24 Q27 8 45 8 Q63 8 63 24 L63 20 Q57 13 45 13 Q33 13 27 20 Z" fill="#EF6C00" stroke="#3B2E5A" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M45 8 Q46 3 52 4" fill="none" stroke="#EF6C00" strokeWidth="3.2" strokeLinecap="round" />
          {/* face */}
          <circle cx="38" cy="27" r="3.4" fill="#3B2E5A" />
          <circle cx="52" cy="27" r="3.4" fill="#3B2E5A" />
          <circle cx="39.1" cy="25.9" r="1.2" fill="#FAFAFA" />
          <circle cx="53.1" cy="25.9" r="1.2" fill="#FAFAFA" />
          <path d="M38 36 Q45 42 52 36" fill="none" stroke="#3B2E5A" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="31" cy="33" r="3.2" fill="#FFB3BE" opacity="0.8" />
          <circle cx="59" cy="33" r="3.2" fill="#FFB3BE" opacity="0.8" />
          {/* arms: pointing at the pipes, other at his side */}
          <path d="M30 56 Q18 52 8 44" fill="none" stroke="#3B2E5A" strokeWidth="8" strokeLinecap="round" />
          <path d="M30 56 Q18 52 8 44" fill="none" stroke="#FFF3E0" strokeWidth="4.8" strokeLinecap="round" />
          <circle cx="7" cy="42.5" r="4.8" fill="#FFD9B3" stroke="#3B2E5A" strokeWidth="2.8" />
          <path d="M60 56 Q66 68 63 78" fill="none" stroke="#3B2E5A" strokeWidth="8" strokeLinecap="round" />
          <path d="M60 56 Q66 68 63 78" fill="none" stroke="#FFF3E0" strokeWidth="4.8" strokeLinecap="round" />
          <circle cx="63" cy="81" r="4.8" fill="#FFD9B3" stroke="#3B2E5A" strokeWidth="2.8" />
        </svg>
      </div>

      {/* celebration */}
      {done && (
        <>
          <div
            className="pointer-events-none absolute z-40 w-fit px-4 py-1.5"
            style={{ left: "50%", top: "3%", transform: "translateX(-50%)", background: "#4CAF50", color: "#fff", border: "3px solid #3B2E5A", borderRadius: 999, animation: "pop-in .4s ease both", whiteSpace: "nowrap" }}
            role="status"
          >
            <span className="text-sm font-black">{fa ? "لولهٔ سالم پیدا شد!" : "Found the unbroken pipe!"}</span>
          </div>
          {[0, 1, 2, 3].map((i) => (
            <svg key={i} viewBox="0 0 16 16" className="pointer-events-none absolute z-40 w-[3.4%]" style={{ left: `${20 + i * 20}%`, top: "16%", animation: `confetti-fall 1.5s ${i * 0.15}s ease-in forwards` }} aria-hidden>
              <rect x="2" y="2" width="10" height="10" rx="3" fill={["#FF6B81", "#FFD154", "#1EC8CF", "#8BC34A"][i]} stroke="#3B2E5A" strokeWidth="1.6" />
            </svg>
          ))}
        </>
      )}
    </Scene>
  );
}
