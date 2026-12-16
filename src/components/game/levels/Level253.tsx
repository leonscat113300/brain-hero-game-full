"use client";

import React, { useRef, useState } from "react";
import type { LevelProps } from "@/lib/game/types";
import { Scene, sfx } from "./shared";

/* ------------------------------------------------------------------ */
/* Level 253 — The Crossing Button. DOCX: عابر پیاده نمی‌تواند از       */
/* خیابان عبور کند / دکمه چراغ عابر را لمس کن تا علامت عبور فعال شود.  */
/* (لمس) A zebra crossing with waiting cars and a pedestrian. Tapping  */
/* the yellow pole button turns the walk light green, the cars halt    */
/* with brake marks, and the pedestrian walks across the zebra → win.  */
/* Tapping the pedestrian directly (jaywalking) is a mistake.          */
/* ------------------------------------------------------------------ */

export default function Level253({ lang, solved, onSolved, onMistake, onProgress, hintPulse }: LevelProps) {
  const [green, setGreen] = useState(false);
  const [walking, setWalking] = useState(false);
  const [done, setDone] = useState(false);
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

  const pressButton = () => {
    if (solved || doneRef.current || green) return;
    setGreen(true);
    sfx.click();
    onProgress(0.4);
    timers.current.push(setTimeout(() => sfx.chime(), 350));
    timers.current.push(
      setTimeout(() => {
        setWalking(true);
        onProgress(0.8);
        sfx.whoosh();
      }, 900)
    );
    timers.current.push(setTimeout(finish, 2200));
  };

  const tapPedestrian = () => {
    if (solved || doneRef.current || walking || green) return;
    sfx.fail();
    onMistake({
      fa: "عبور بی‌چراغ خطرناک است! اول دکمهٔ چراغ عابر را لمس کن.",
      en: "Crossing without the light is dangerous! Tap the crossing button first.",
    });
  };

  const tapCar = () => {
    if (solved || doneRef.current || walking) return;
    sfx.fail();
    onMistake({
      fa: "ماشین‌ها طبق چراغ خودشان حرکت می‌کنند؛ از دکمهٔ عابر استفاده کن!",
      en: "Cars follow their own light; use the pedestrian button!",
    });
  };

  const highlightButton = hintPulse > 0 && !solved && !green && !done;

  return (
    <Scene bg="linear-gradient(180deg,#FFF3E0 0%,#FBE8D0 100%)">
      {/* road */}
      <div className="absolute" style={{ left: "6%", top: "20%", width: "88%", height: "34%" }} aria-hidden>
        <svg viewBox="0 0 440 170" className="block h-full w-full">
          <rect x="0" y="0" width="440" height="170" rx="16" fill="#546E7A" stroke="#37474F" strokeWidth="5" />
          {/* zebra stripes (center) */}
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={190 + i * 14} y="8" width="9" height="154" rx="4" fill="#ECEFF1" opacity="0.85" />
          ))}
          {/* lane dashes */}
          <line x1="0" y1="85" x2="185" y2="85" stroke="#FFF" strokeWidth="4" strokeDasharray="18 14" opacity="0.7" />
          <line x1="256" y1="85" x2="440" y2="85" stroke="#FFF" strokeWidth="4" strokeDasharray="18 14" opacity="0.7" />
          {/* waiting car (left lane) */}
          <g style={{ transition: "transform .5s ease" }}>
            <rect x="40" y="96" width="104" height="40" rx="12" fill="#E57373" stroke="#263238" strokeWidth="4.5" />
            <path d="M70 96 l14 -18 h30 l12 18 Z" fill="#EF9A9A" stroke="#263238" strokeWidth="4" />
            <circle cx="62" cy="138" r="11" fill="#37474F" stroke="#263238" strokeWidth="3.5" />
            <circle cx="122" cy="138" r="11" fill="#37474F" stroke="#263238" strokeWidth="3.5" />
            <circle cx="148" cy="112" r="7" fill={green ? "#EF5350" : "#FFF59D"} stroke="#263238" strokeWidth="3" />
          </g>
          {/* waiting car (right lane, mirrored) */}
          <g style={{ transition: "transform .5s ease" }}>
            <rect x="298" y="30" width="104" height="40" rx="12" fill="#4FA3E3" stroke="#263238" strokeWidth="4.5" />
            <path d="M330 30 l14 -18 h30 l12 18 Z" fill="#90CAF9" stroke="#263238" strokeWidth="4" />
            <circle cx="320" cy="72" r="11" fill="#37474F" stroke="#263238" strokeWidth="3.5" />
            <circle cx="380" cy="72" r="11" fill="#37474F" stroke="#263238" strokeWidth="3.5" />
            <circle cx="292" cy="46" r="7" fill={green ? "#EF5350" : "#FFF59D"} stroke="#263238" strokeWidth="3" />
          </g>
        </svg>
        {/* car tap zone (mistake) */}
        <button
          onClick={tapCar}
          disabled={solved || done || walking}
          aria-label={fa ? "ماشین" : "car"}
          className="absolute cursor-pointer"
          style={{ left: "6%", top: "52%", width: "30%", height: "44%", background: "transparent", border: "none" }}
        />
      </div>

      {/* pedestrian signal box (top-left corner of the scene — clear of the blue car) */}
      <div className="pointer-events-none absolute" style={{ left: "4%", top: "0.5%", width: "16%" }} aria-hidden>
        <svg viewBox="0 0 80 110" className="block w-full">
          <rect x="14" y="8" width="52" height="94" rx="14" fill="#546E7A" stroke="#263238" strokeWidth="4.5" />
          <circle cx="40" cy="34" r="16" fill={green || done ? "#EF5350" : "#EF5350"} opacity={green || done ? 0.25 : 1} stroke="#0B1E24" strokeWidth="3" />
          <path d="M31 34 a9 9 0 0 0 18 0" fill="none" stroke="#3B2E5A" strokeWidth="3" opacity={green || done ? 0.3 : 1} />
          <circle cx="40" cy="72" r="16" fill={green || done ? "#7CFFB2" : "#263238"} stroke="#0B1E24" strokeWidth="3" style={green || done ? { animation: "breathe 1s ease-in-out infinite", transformOrigin: "40px 72px" } : undefined} />
          {green && (
            <g style={{ animation: "breathe 1s ease-in-out infinite", transformOrigin: "40px 72px" }}>
              <circle cx="36" cy="66" r="3.4" fill="#1B5E20" />
              <circle cx="44" cy="66" r="3.4" fill="#1B5E20" />
              <path d="M35 78 q5 5 10 0" stroke="#1B5E20" strokeWidth="3" fill="none" strokeLinecap="round" />
            </g>
          )}
        </svg>
      </div>

      {/* crossing button pole (bottom-left sidewalk) */}
      <div className="absolute" style={{ left: "6%", top: "56%", width: "14%" }} aria-hidden>
        <svg viewBox="0 0 70 150" className="block w-full">
          <rect x="28" y="30" width="14" height="110" rx="6" fill="#78909C" stroke="#263238" strokeWidth="4" />
          <rect x="12" y="8" width="46" height="34" rx="10" fill="#37474F" stroke="#263238" strokeWidth="4" />
          <circle
            cx="35"
            cy="25"
            r="12"
            fill={green || done ? "#7CFFB2" : "#FFD154"}
            stroke="#0B1E24"
            strokeWidth="3.5"
            style={green || done ? undefined : { animation: "breathe 1.4s ease-in-out infinite", transformOrigin: "35px 25px" }}
          />
          <path d="M35 18 v8 h7" stroke={green || done ? "#1B5E20" : "#5D4037"} strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
        <button
          onClick={pressButton}
          disabled={solved || done || green}
          aria-label={fa ? "دکمهٔ چراغ عابر" : "crossing button"}
          className="absolute cursor-pointer rounded-2xl"
          style={{ left: "8%", top: "0%", width: "84%", height: "30%", background: "transparent", border: "none", filter: highlightButton ? "drop-shadow(0 0 12px #FFD154)" : undefined }}
        />
      </div>

      {/* pedestrian */}
      <div
        className="pointer-events-none absolute"
        style={{ left: "24%", top: "58%", width: "9%" }}
        aria-hidden
      >
        <button
          onClick={tapPedestrian}
          disabled={solved || done || walking}
          aria-label={fa ? "عابر پیاده" : "pedestrian"}
          className="absolute cursor-pointer"
          style={{ left: "-30%", top: "-15%", width: "160%", height: "130%", background: "transparent", border: "none" }}
        />
        <svg
          viewBox="0 0 60 90"
          className="block w-full"
          style={{
            transform: walking || done ? "translateX(560%)" : "translateX(0)",
            transition: "transform 1.3s ease-in-out",
            animation: walking ? "bob .4s ease-in-out infinite" : undefined,
          }}
        >
          {/* ground shadow */}
          <ellipse cx="30" cy="82" rx="15" ry="3.4" fill="#3B2E5A" opacity="0.16" />
          {/* legs (jeans) + shoes */}
          <path d="M25 50 L25 70 M35 50 L35 70" stroke="#3B2E5A" strokeWidth="6.5" strokeLinecap="round" />
          <path d="M25 50 L25 68 M35 50 L35 68" stroke="#4A5A8C" strokeWidth="3.8" strokeLinecap="round" />
          <ellipse cx="23.5" cy="73.5" rx="7" ry="4" fill="#6D4C41" stroke="#3B2E5A" strokeWidth="2.8" />
          <ellipse cx="36.5" cy="73.5" rx="7" ry="4" fill="#6D4C41" stroke="#3B2E5A" strokeWidth="2.8" />
          {/* orange jacket */}
          <rect x="19" y="26" width="22" height="27" rx="9" fill="#EF6C00" stroke="#3B2E5A" strokeWidth="3.5" />
          <path d="M30 32 L30 52" stroke="#3B2E5A" strokeWidth="2" opacity="0.45" />
          {/* arms: one raised waving for the light */}
          <path d="M21 32 Q13 36 12 45" fill="none" stroke="#3B2E5A" strokeWidth="6.5" strokeLinecap="round" />
          <path d="M21 32 Q13 36 12 45" fill="none" stroke="#EF6C00" strokeWidth="3.8" strokeLinecap="round" />
          <circle cx="11.5" cy="47.5" r="3.8" fill="#FFD9B3" stroke="#3B2E5A" strokeWidth="2.4" />
          <path d="M39 32 Q48 27 51 19" fill="none" stroke="#3B2E5A" strokeWidth="6.5" strokeLinecap="round" />
          <path d="M39 32 Q48 27 51 19" fill="none" stroke="#EF6C00" strokeWidth="3.8" strokeLinecap="round" />
          <circle cx="52" cy="16.5" r="3.8" fill="#FFD9B3" stroke="#3B2E5A" strokeWidth="2.4" />
          {/* head */}
          <circle cx="30" cy="13" r="11.5" fill="#FFD9B3" stroke="#3B2E5A" strokeWidth="3.5" />
          {/* hair */}
          <path d="M18.5 12 Q18.5 1.5 30 1.5 Q41.5 1.5 41.5 12 Q37 6.5 30 6.5 Q23 6.5 18.5 12 Z" fill="#5D4037" stroke="#3B2E5A" strokeWidth="2.4" />
          {/* face */}
          <circle cx="25.5" cy="13" r="2.4" fill="#3B2E5A" />
          <circle cx="34.5" cy="13" r="2.4" fill="#3B2E5A" />
          <circle cx="26.3" cy="12.2" r="0.9" fill="#FAFAFA" />
          <circle cx="35.3" cy="12.2" r="0.9" fill="#FAFAFA" />
          <path d="M26 19 Q30 22 34 19" fill="none" stroke="#3B2E5A" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="21.5" cy="17" r="2.2" fill="#FFB3BE" opacity="0.85" />
          <circle cx="38.5" cy="17" r="2.2" fill="#FFB3BE" opacity="0.85" />
        </svg>
      </div>

      {/* celebration */}
      {done && (
        <>
          <div
            className="pointer-events-none absolute z-40 w-fit px-4 py-1.5"
            style={{ left: "50%", top: "2.5%", transform: "translateX(-50%)", background: "#66BB6A", color: "#fff", border: "3px solid #2E7D32", borderRadius: 999, animation: "pop-in .4s ease both", whiteSpace: "nowrap" }}
            role="status"
          >
            <span className="text-sm font-black">{fa ? "عبور امن انجام شد!" : "Safe crossing complete!"}</span>
          </div>
          {[0, 1, 2, 3].map((i) => (
            <svg key={i} viewBox="0 0 16 16" className="pointer-events-none absolute z-40 w-[3.4%]" style={{ left: `${14 + i * 22}%`, top: "8%", animation: `confetti-fall 1.5s ${i * 0.15}s ease-in forwards` }} aria-hidden>
              <rect x="2" y="2" width="10" height="10" rx="3" fill={["#7CFFB2", "#FFD154", "#EF6C00", "#4FA3E3"][i]} stroke="#2E7D32" strokeWidth="1.6" />
            </svg>
          ))}
        </>
      )}
    </Scene>
  );
}
