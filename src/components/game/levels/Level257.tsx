"use client";

import React, { useRef, useState } from "react";
import type { LevelProps } from "@/lib/game/types";
import { Scene, useDragMove, sfx } from "./shared";

/* ------------------------------------------------------------------ */
/* Level 257 — The Shop Shutter. DOCX: فروشنده نمی‌تواند مغازه را باز    */
/* کند / کرکره را بالا بکش و قفل پایین آن را باز کن. (چندمرحله‌ای)       */
/* Two ordered phases: (1) tap the padlock at the shutter's bottom to   */
/* pop it open; (2) grab the handle and drag the shutter UP — it rolls  */
/* up revealing the lit shop interior; the shopkeeper cheers → win.     */
/* Dragging the shutter while still locked = shake + mistake.           */
/* Differs from other multi-step levels: unlock→pull with a real drag   */
/* distance threshold and a rolling shutter reveal.                     */
/* ------------------------------------------------------------------ */

export default function Level257({ lang, solved, onSolved, onMistake, onProgress, hintPulse }: LevelProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [raised, setRaised] = useState(false);
  const [done, setDone] = useState(false);
  const [shake, setShake] = useState(false);
  const shutterRef = useRef<HTMLDivElement | null>(null);
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const doneRef = useRef(false);
  const fa = lang === "fa";

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    sfx.unlock();
    timers.current.push(setTimeout(() => sfx.sparkle(), 450));
    timers.current.push(setTimeout(() => sfx.fanfare(), 1050));
    timers.current.push(
      setTimeout(() => {
        onProgress(1);
        setDone(true);
        onSolved();
      }, 1900)
    );
  };

  const drag = useDragMove((d, api) => {
    api.reset();
    if (doneRef.current || raised) return;
    if (!d.everMoved) return;
    if (!unlocked) {
      setShake(true);
      sfx.fail();
      onMistake({
        fa: "کرکره قفل است! اول قفل پایین را باز کن.",
        en: "The shutter is locked! Open the padlock at the bottom first.",
      });
      timers.current.push(setTimeout(() => setShake(false), 600));
      return;
    }
    if (d.y < -36) {
      setRaised(true);
      sfx.whoosh();
      onProgress(0.85);
      timers.current.push(setTimeout(() => sfx.chime(), 500));
      timers.current.push(setTimeout(finish, 1600));
    } else {
      sfx.tick();
      onMistake({
        fa: "کرکره را بیشتر به بالا بکش!",
        en: "Pull the shutter further up!",
      });
    }
  });

  const unlockPadlock = () => {
    if (solved || doneRef.current || unlocked) return;
    setUnlocked(true);
    sfx.pop();
    onProgress(0.45);
    timers.current.push(setTimeout(() => sfx.sparkle(), 300));
  };

  const highlightPadlock = hintPulse > 0 && !solved && !unlocked;
  const highlightHandle = hintPulse > 0 && !solved && unlocked && !raised;

  return (
    <Scene bg="linear-gradient(180deg,#FFF3E0 0%,#F5E1C2 100%)">
      {/* storefront */}
      <div className="absolute" style={{ left: "14%", top: "8%", width: "72%" }} aria-hidden>
        <svg viewBox="0 0 340 250" className="block w-full">
          {/* awning */}
          <path d="M20 34 q150 -26 300 0 l-10 22 q-140 -22 -280 0 Z" fill="#EF6C00" stroke="#3B2E5A" strokeWidth="4.5" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M${38 + i * 50} 22 l-6 30`} stroke="#FFF3E0" strokeWidth="7" opacity="0.75" />
          ))}
          {/* wall */}
          <rect x="14" y="56" width="312" height="186" rx="12" fill="#FFE0B2" stroke="#3B2E5A" strokeWidth="5" />
          {/* shop interior (revealed when raised) */}
          <rect x="50" y="76" width="240" height="150" rx="10" fill={raised || done ? "#FFF8E1" : "#4E342E"} stroke="#3B2E5A" strokeWidth="4" />
          {raised || done ? (
            <g>
              <rect x="70" y="96" width="200" height="10" rx="4" fill="#8D6E63" />
              <rect x="70" y="140" width="200" height="10" rx="4" fill="#8D6E63" />
              {[0, 1, 2].map((i) => (
                <rect key={i} x={86 + i * 60} y="74" width="24" height="22" rx="5" fill={["#EF5350", "#66BB6A", "#4FA3E3"][i]} stroke="#3B2E5A" strokeWidth="2.5" />
              ))}
              {[0, 1, 2].map((i) => (
                <circle key={`b${i}`} cx={100 + i * 60} cy="130" r="9" fill={["#FFD54F", "#BA68C8", "#4DB6AC"][i]} stroke="#3B2E5A" strokeWidth="2.5" />
              ))}
              <text x="170" y="200" textAnchor="middle" fontSize="16" fontWeight="900" fill="#6D4C41">
                {fa ? "مغازه باز است!" : "OPEN!"}
              </text>
            </g>
          ) : (
            <text x="170" y="160" textAnchor="middle" fontSize="13" fontWeight="700" fill="#8D6E63" opacity="0.8">
              {fa ? "؟" : "?"}
            </text>
          )}
          {/* rolling shutter */}
          <g style={{ transform: raised || done ? "translateY(-158px)" : "translateY(0)", transition: "transform .9s cubic-bezier(.6,-0.2,.3,1.2)" }}>
            <rect x="50" y="76" width="240" height="150" rx="8" fill="#B0BEC5" stroke="#37474F" strokeWidth="5" />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <line key={i} x1="54" y1={92 + i * 24} x2="286" y2={92 + i * 24} stroke="#78909C" strokeWidth="4" />
            ))}
            {/* handle */}
            <rect x="140" y="196" width="60" height="14" rx="7" fill="#546E7A" stroke="#263238" strokeWidth="3.5" />
          </g>
          {/* padlock at bottom */}
          {!unlocked && !raised && (
            <g>
              <rect x="150" y="208" width="40" height="32" rx="8" fill="#FFD54F" stroke="#3B2E5A" strokeWidth="4" />
              <path d="M158 208 v-10 a12 12 0 0 1 24 0 v10" fill="none" stroke="#3B2E5A" strokeWidth="5" />
              <circle cx="170" cy="222" r="5" fill="#3B2E5A" />
            </g>
          )}
          {/* shopkeeper (appears when raised) */}
          {(raised || done) && (
            <g transform="translate(246 118)" style={{ animation: "pop-in .5s ease both", transformOrigin: "22px 40px" }}>
              {/* shadow */}
              <ellipse cx="22" cy="95" rx="20" ry="4" fill="#3B2E5A" opacity="0.14" />
              {/* legs + shoes */}
              <path d="M16 62 L16 86 M28 62 L28 86" stroke="#3B2E5A" strokeWidth="6.5" strokeLinecap="round" />
              <path d="M16 62 L16 84 M28 62 L28 84" stroke="#33205E" strokeWidth="3.8" strokeLinecap="round" />
              <ellipse cx="14.5" cy="90" rx="7" ry="4" fill="#6D4C41" stroke="#3B2E5A" strokeWidth="2.6" />
              <ellipse cx="29.5" cy="90" rx="7" ry="4" fill="#6D4C41" stroke="#3B2E5A" strokeWidth="2.6" />
              {/* orange shirt + white apron */}
              <rect x="6" y="30" width="32" height="36" rx="11" fill="#EF6C00" stroke="#3B2E5A" strokeWidth="3.5" />
              <path d="M14 38 L30 38 L32 62 Q22 66 12 62 Z" fill="#FFF8E1" stroke="#3B2E5A" strokeWidth="2.6" strokeLinejoin="round" />
              <path d="M14 38 L16 32 M30 38 L28 32" stroke="#3B2E5A" strokeWidth="2.4" strokeLinecap="round" />
              {/* arms up cheering */}
              <path d="M8 36 Q0 28 2 18" fill="none" stroke="#3B2E5A" strokeWidth="6.5" strokeLinecap="round" />
              <path d="M8 36 Q0 28 2 18" fill="none" stroke="#EF6C00" strokeWidth="3.8" strokeLinecap="round" />
              <circle cx="2.5" cy="14.5" r="4" fill="#FFD9B3" stroke="#3B2E5A" strokeWidth="2.4" />
              <path d="M36 36 Q44 28 41 18" fill="none" stroke="#3B2E5A" strokeWidth="6.5" strokeLinecap="round" />
              <path d="M36 36 Q44 28 41 18" fill="none" stroke="#EF6C00" strokeWidth="3.8" strokeLinecap="round" />
              <circle cx="40.5" cy="14.5" r="4" fill="#FFD9B3" stroke="#3B2E5A" strokeWidth="2.4" />
              {/* head */}
              <circle cx="22" cy="14" r="12" fill="#FFD9B3" stroke="#3B2E5A" strokeWidth="3.5" />
              {/* hair */}
              <path d="M10 12 Q10 1 22 1 Q34 1 34 12 Q29 6 22 6 Q15 6 10 12 Z" fill="#5D4037" stroke="#3B2E5A" strokeWidth="2.4" />
              {/* happy face */}
              <circle cx="17.5" cy="12.5" r="2.4" fill="#3B2E5A" />
              <circle cx="26.5" cy="12.5" r="2.4" fill="#3B2E5A" />
              <circle cx="18.3" cy="11.7" r="0.9" fill="#FAFAFA" />
              <circle cx="27.3" cy="11.7" r="0.9" fill="#FAFAFA" />
              <path d="M16 18 Q22 24 28 18" fill="none" stroke="#3B2E5A" strokeWidth="2.4" strokeLinecap="round" />
              <circle cx="13" cy="16.5" r="2.2" fill="#FFB3BE" opacity="0.85" />
              <circle cx="31" cy="16.5" r="2.2" fill="#FFB3BE" opacity="0.85" />
            </g>
          )}
        </svg>

        {/* shutter drag zone */}
        {!raised && (
          <div
            ref={shutterRef}
            {...drag.bind}
            aria-label={fa ? "کرکره" : "shutter"}
            className="absolute cursor-grab"
            style={{ left: "12%", top: "28%", width: "76%", height: "62%", background: "transparent", border: "none", touchAction: "none", filter: highlightHandle ? "drop-shadow(0 0 12px #FFD154)" : undefined, animation: shake ? "shake-hard .5s ease" : undefined }}
          />
        )}

        {/* padlock tap zone (on top of drag zone) */}
        {!unlocked && !raised && (
          <button
            onClick={unlockPadlock}
            disabled={solved || done}
            aria-label={fa ? "قفل کرکره" : "padlock"}
            className="absolute cursor-pointer rounded-xl"
            style={{ left: "40%", top: "80%", width: "20%", height: "16%", background: "transparent", border: "none", filter: highlightPadlock ? "drop-shadow(0 0 12px #FFD154)" : undefined }}
          />
        )}
      </div>

      {/* celebration */}
      {done && (
        <>
          <div
            className="pointer-events-none absolute z-40 w-fit px-4 py-1.5"
            style={{ left: "50%", top: "2.5%", transform: "translateX(-50%)", background: "#EF6C00", color: "#fff", border: "3px solid #BF360C", borderRadius: 999, animation: "pop-in .4s ease both", whiteSpace: "nowrap" }}
            role="status"
          >
            <span className="text-sm font-black">{fa ? "مغازه به روی مشتری‌ها باز شد!" : "The shop is open for business!"}</span>
          </div>
          {[0, 1, 2, 3].map((i) => (
            <svg key={i} viewBox="0 0 16 16" className="pointer-events-none absolute z-40 w-[3.4%]" style={{ left: `${14 + i * 22}%`, top: "8%", animation: `confetti-fall 1.5s ${i * 0.15}s ease-in forwards` }} aria-hidden>
              <rect x="2" y="2" width="10" height="10" rx="3" fill={["#EF6C00", "#FFD54F", "#66BB6A", "#4FA3E3"][i]} stroke="#BF360C" strokeWidth="1.6" />
            </svg>
          ))}
        </>
      )}
    </Scene>
  );
}
