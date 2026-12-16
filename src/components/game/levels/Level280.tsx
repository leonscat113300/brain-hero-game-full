"use client";

import React, { useEffect, useRef, useState } from "react";
import type { LevelProps } from "@/lib/game/types";
import { Scene, sfx, useDragMove, overElement } from "./shared";

/* ------------------------------------------------------------------ */
/* Level 280 — The New Ice Cream. DOCX: کودک بستنی‌اش را روی زمین        */
/* انداخته؛ کمکش کن / بستنی جدید را از فروشگاه بگیر و به کودک بده.      */
/* (چندمرحله‌ای) Phase 1: tap the kiosk freezer window → the vendor     */
/* slides a fresh cone onto the counter ledge. Phase 2: drag that      */
/* cone to the sad child → the child brightens up, jumps with joy      */
/* → win. Tapping the child first = mistake (the fallen cone is        */
/* dirty). Dropping the cone off-target = silent snap back.            */
/* Differs from L268 (multi-step closing: fold, carry, shut) — here a  */
/* purchase tap feeds a gift drag to a character.                      */
/* ------------------------------------------------------------------ */

export default function Level280({ lang, solved, onSolved, onMistake, onProgress, hintPulse }: LevelProps) {
  const [gotCone, setGotCone] = useState(false);
  const [happy, setHappy] = useState(false);
  const [done, setDone] = useState(false);
  const coneRef = useRef<HTMLDivElement | null>(null);
  const childRef = useRef<HTMLDivElement | null>(null);
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const doneRef = useRef(false);
  const fa = lang === "fa";

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    sfx.unlock();
    timers.current.push(setTimeout(() => sfx.sparkle(), 450));
    timers.current.push(setTimeout(() => sfx.fanfare(), 950));
    timers.current.push(
      setTimeout(() => {
        onProgress(1);
        setDone(true);
        onSolved();
      }, 1800)
    );
  };

  const dragCone = useDragMove((d, api) => {
    if (!gotCone || happy || doneRef.current) return;
    if (overElement(coneRef, childRef, 36)) {
      api.reset();
      setHappy(true);
      sfx.cheer();
      onProgress(0.9);
      timers.current.push(setTimeout(() => sfx.chime(), 700));
      timers.current.push(setTimeout(finish, 1700));
    } else {
      api.reset();
    }
  });

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const tapFreezer = () => {
    if (solved || doneRef.current || gotCone || happy || done) return;
    setGotCone(true);
    sfx.unlock();
    onProgress(0.5);
    timers.current.push(setTimeout(() => sfx.pop(), 350));
  };

  const tapChild = () => {
    if (solved || doneRef.current || happy || done) return;
    if (!gotCone) {
      sfx.fail();
      onMistake({
        fa: "بستنی‌اش روی زمین کثیف شده؛ اول بستنی تازه بگیر.",
        en: "The fallen cone is dirty; first get a fresh one.",
      });
    }
  };

  const hlFreezer = hintPulse > 0 && !solved && !gotCone;
  const hlCone = hintPulse > 0 && !solved && gotCone && !happy;

  return (
    <Scene bg="linear-gradient(180deg,#FFE7C4 0%,#FFF5E0 48%,#D7CBA9 100%)">
      {/* pavement */}
      <div className="absolute inset-x-0 bottom-0 h-[20%]" style={{ background: "#B7A98C", borderTop: "6px solid #8C7B5A" }} aria-hidden>
        {[16, 42, 68].map((x) => (
          <div key={x} className="absolute top-0 h-full" style={{ left: `${x}%`, borderLeft: "4px solid rgba(140,123,90,.4)" }} />
        ))}
      </div>

      {/* ice cream kiosk */}
      <div className="absolute" style={{ left: "62%", top: "12%", width: "34%" }} aria-hidden>
        <svg viewBox="0 0 190 220" className="block w-full">
          {/* roof awning */}
          <polygon points="6,44 95,8 184,44 184,58 6,58" fill="#EC407A" stroke="#96405D" strokeWidth="5" />
          {[22, 52, 82, 112, 142, 172].map((x) => (
            <line key={x} x1={x} y1="52" x2={x + 14} y2="20" stroke="#96405D" strokeWidth="4" opacity="0.5" />
          ))}
          {/* kiosk body */}
          <rect x="14" y="56" width="162" height="150" rx="10" fill="#FFF3D6" stroke="#96405D" strokeWidth="5" />
          {/* cone sign */}
          <polygon points="95,86 110,120 80,120" fill="#E8A25C" stroke="#8C5A2B" strokeWidth="3.5" />
          <circle cx="95" cy="80" r="10" fill="#F4933F" stroke="#8C5A2B" strokeWidth="3" />
          {/* freezer window (tap target visual) */}
          <rect x="30" y="132" width="130" height="56" rx="10" fill={gotCone ? "#B2EBDF" : "#DCF7F8"} stroke="#2FA898" strokeWidth="4.5" />
          <line x1="95" y1="132" x2="95" y2="188" stroke="#2FA898" strokeWidth="3" opacity="0.6" />
          {/* vendor */}
          <circle cx="66" cy="150" r="11" fill="#FFD9B3" stroke="#3B2E5A" strokeWidth="2.5" />
          <path d="M55 148 Q55 138 66 138 Q77 138 77 148 Q66 144 55 148 Z" fill="#2FA898" stroke="#3B2E5A" strokeWidth="2.2" />
          <circle cx="62" cy="151" r="1.7" fill="#3B2E5A" />
          <circle cx="70" cy="151" r="1.7" fill="#3B2E5A" />
          <path d="M62.5 156 Q66 159 69.5 156" fill="none" stroke="#3B2E5A" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="56" y="161" width="20" height="27" rx="7" fill="#2FA898" stroke="#3B2E5A" strokeWidth="2.5" />
          {/* counter ledge */}
          <rect x="30" y="188" width="130" height="10" rx="4" fill="#E8A25C" stroke="#8C5A2B" strokeWidth="3" />
          {/* snowflake stickers */}
          <text x="130" y="152" fontSize="16" fill="#2FA898">❄</text>
          <text x="146" y="172" fontSize="12" fill="#2FA898">❄</text>
        </svg>
        {/* freezer tap zone */}
        <button
          onClick={tapFreezer}
          disabled={solved || done || gotCone}
          aria-label={fa ? "ویترین بستنی‌فروشی" : "ice cream freezer"}
          className="absolute cursor-pointer"
          style={{ left: "14%", top: "56%", width: "70%", height: "30%", background: "transparent", border: "none", filter: hlFreezer ? "drop-shadow(0 0 12px #FFD154)" : undefined }}
        />
      </div>

      {/* child (tap before cone = mistake) */}
      <div
        ref={childRef}
        role="button"
        aria-label={fa ? "کودک" : "the child"}
        onClick={tapChild}
        className="absolute cursor-pointer"
        style={{ left: "10%", top: "40%", width: "22%" }}
      >
        <svg viewBox="0 0 110 150" className="block w-full" style={{ animation: happy ? "bob .7s ease-in-out 3" : undefined }}>
          {/* ground shadow */}
          <ellipse cx="55" cy="143" rx="28" ry="4.5" fill="#3B2E5A" opacity="0.14" />
          {/* legs (jeans) + sneakers */}
          <path d="M47 100 L47 128 M63 100 L63 128" stroke="#3B2E5A" strokeWidth="7.5" strokeLinecap="round" />
          <path d="M47 100 L47 126 M63 100 L63 126" stroke="#4A5A8C" strokeWidth="4.4" strokeLinecap="round" />
          <ellipse cx="45" cy="132.5" rx="8.5" ry="4.8" fill="#EC407A" stroke="#3B2E5A" strokeWidth="3" />
          <ellipse cx="65" cy="132.5" rx="8.5" ry="4.8" fill="#EC407A" stroke="#3B2E5A" strokeWidth="3" />
          {/* shirt (purple, turns pink when happy) */}
          <rect x="36" y="58" width="38" height="46" rx="13" fill={happy ? "#EC407A" : "#7E57C2"} stroke="#3B2E5A" strokeWidth="3.5" />
          {/* head */}
          <circle cx="55" cy="36" r="21" fill="#FFD9B3" stroke="#3B2E5A" strokeWidth="4" />
          {/* hair */}
          <path d="M34 32 Q33 13 55 13 Q77 13 76 32 Q70 21 55 21 Q40 21 34 32 Z" fill="#5D3A17" stroke="#3B2E5A" strokeWidth="3" />
          <path d="M55 13 Q57 6 64 8" fill="none" stroke="#5D3A17" strokeWidth="3.4" strokeLinecap="round" />
          {happy ? (
            <>
              <path d="M42 34 Q46 29 50 34 M60 34 Q64 29 68 34" fill="none" stroke="#3B2E5A" strokeWidth="3" strokeLinecap="round" />
              <path d="M45 44 Q55 54 65 44" fill="none" stroke="#3B2E5A" strokeWidth="3.2" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx="47" cy="35" r="3" fill="#3B2E5A" />
              <circle cx="63" cy="35" r="3" fill="#3B2E5A" />
              <circle cx="48.1" cy="33.9" r="1.1" fill="#FAFAFA" />
              <circle cx="64.1" cy="33.9" r="1.1" fill="#FAFAFA" />
              <path d="M42 29 Q46 27 50 29 M60 29 Q64 27 68 29" fill="none" stroke="#3B2E5A" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M47 46 Q55 41 63 46" fill="none" stroke="#3B2E5A" strokeWidth="3" strokeLinecap="round" />
              {/* tear */}
              <path d="M43 40 Q40 45 43 48 Q46 45 43 40 Z" fill="#7EC8E3" stroke="#3B2E5A" strokeWidth="1.6" />
            </>
          )}
          <circle cx="38" cy="42" r="3.4" fill="#FFB3BE" opacity="0.85" />
          <circle cx="72" cy="42" r="3.4" fill="#FFB3BE" opacity="0.85" />
          {/* arms + fresh cone when happy */}
          {happy ? (
            <>
              <path d="M38 66 Q26 58 24 46" fill="none" stroke="#3B2E5A" strokeWidth="7" strokeLinecap="round" />
              <path d="M38 66 Q26 58 24 46" fill="none" stroke="#EC407A" strokeWidth="4.2" strokeLinecap="round" />
              <circle cx="23.5" cy="43" r="4.5" fill="#FFD9B3" stroke="#3B2E5A" strokeWidth="2.6" />
              <path d="M72 66 Q86 58 90 50" fill="none" stroke="#3B2E5A" strokeWidth="7" strokeLinecap="round" />
              <path d="M72 66 Q86 58 90 50" fill="none" stroke="#EC407A" strokeWidth="4.2" strokeLinecap="round" />
              <polygon points="90,66 95,50 85,50" fill="#E8A25C" stroke="#8C5A2B" strokeWidth="2.6" strokeLinejoin="round" />
              <path d="M87 56 L93 58 M86 61 L94 63" stroke="#8C5A2B" strokeWidth="1.8" />
              <circle cx="90" cy="47" r="6.5" fill="#F4933F" stroke="#8C5A2B" strokeWidth="2.6" />
              <circle cx="87.5" cy="44.5" r="2" fill="#FFE082" />
              <circle cx="90.5" cy="53" r="4.5" fill="#FFD9B3" stroke="#3B2E5A" strokeWidth="2.6" />
            </>
          ) : (
            <>
              <path d="M38 66 Q30 74 30 84" fill="none" stroke="#3B2E5A" strokeWidth="7" strokeLinecap="round" />
              <path d="M38 66 Q30 74 30 84" fill="none" stroke="#7E57C2" strokeWidth="4.2" strokeLinecap="round" />
              <circle cx="30" cy="87" r="4.5" fill="#FFD9B3" stroke="#3B2E5A" strokeWidth="2.6" />
              <path d="M72 66 Q80 74 80 84" fill="none" stroke="#3B2E5A" strokeWidth="7" strokeLinecap="round" />
              <path d="M72 66 Q80 74 80 84" fill="none" stroke="#7E57C2" strokeWidth="4.2" strokeLinecap="round" />
              <circle cx="80" cy="87" r="4.5" fill="#FFD9B3" stroke="#3B2E5A" strokeWidth="2.6" />
            </>
          )}
        </svg>
      </div>

      {/* fallen dirty cone + puddle at child's feet */}
      {!happy && (
        <div className="absolute" style={{ left: "26%", top: "78%", width: "10%" }} aria-hidden>
          <svg viewBox="0 0 60 60" className="block w-full">
            <ellipse cx="26" cy="48" rx="22" ry="7" fill="#C9B896" opacity="0.8" />
            <polygon points="30,18 40,42 22,44" fill="#C9A876" stroke="#8C7B5A" strokeWidth="2.5" />
            <circle cx="30" cy="14" r="7" fill="#B0BEC5" stroke="#78909C" strokeWidth="2.5" />
            <path d="M14 50 q12 4 24 0" stroke="#9C8A66" strokeWidth="2.5" fill="none" />
          </svg>
        </div>
      )}

      {/* fresh cone from the kiosk (draggable) */}
      {gotCone && !happy && (
        <div
          ref={coneRef}
          {...dragCone.bind}
          className="absolute cursor-grab touch-none"
          style={{
            left: "66%",
            top: "58%",
            width: "12%",
            touchAction: "none",
            transform: `translate(${dragCone.x}px, ${dragCone.y}px)`,
            filter: hlCone ? "drop-shadow(0 0 12px #FFD154)" : undefined,
            zIndex: 6,
          }}
          aria-hidden
        >
          <svg viewBox="0 0 60 84" className="block w-full">
            <circle cx="30" cy="18" r="12" fill="#F4933F" stroke="#8C5A2B" strokeWidth="3" />
            <circle cx="26" cy="13" r="4" fill="#FFE082" />
            <polygon points="30,26 44,66 16,66" fill="#E8A25C" stroke="#8C5A2B" strokeWidth="3" />
            <path d="M22 38 l16 4 M24 48 l12 3" stroke="#8C5A2B" strokeWidth="2" />
          </svg>
        </div>
      )}

      {/* celebration */}
      {done && (
        <>
          <div
            className="pointer-events-none absolute z-40 w-fit px-4 py-1.5"
            style={{ left: "50%", top: "2.5%", transform: "translateX(-50%)", background: "#EC407A", color: "#fff", border: "3px solid #96405D", borderRadius: 999, animation: "pop-in .4s ease both", whiteSpace: "nowrap" }}
            role="status"
          >
            <span className="text-sm font-black">{fa ? "نجات بستنی!" : "Cone saved!"}</span>
          </div>
          {[0, 1, 2, 3].map((i) => (
            <svg key={i} viewBox="0 0 16 16" className="pointer-events-none absolute z-40 w-[3.4%]" style={{ left: `${14 + i * 22}%`, top: "8%", animation: `confetti-fall 1.5s ${i * 0.15}s ease-in forwards` }} aria-hidden>
              <rect x="2" y="2" width="10" height="10" rx="3" fill={["#EC407A", "#FFD54F", "#9CCC65", "#2FA898"][i]} stroke="#96405D" strokeWidth="1.6" />
            </svg>
          ))}
        </>
      )}
    </Scene>
  );
}
