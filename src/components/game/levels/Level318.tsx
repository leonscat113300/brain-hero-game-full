"use client";

import React, { useEffect, useRef, useState } from "react";
import type { LevelProps } from "@/lib/game/types";
import { Scene, sfx } from "./shared";

/* ------------------------------------------------------------------ */
/* Level 318 — The Wall Code. DOCX: ربات فضایی نمی‌تواند در را باز کند    */
/* / رمز سه‌رقمی را از تعداد ستاره‌ها، سیارات و ماه‌های روی دیوار پیدا    */
/* کن. (شمارش) A mural on the station wall is painted with 5 stars,     */
/* 3 planets and 4 moons of varying sizes (a couple are tiny!). A door  */
/* keypad has three icon-labeled rows (star / planet / moon), each      */
/* with digit buttons 1–6. Setting a slot fills it; all three set →     */
/* auto-check: correct opens the door, wrong shakes + mistake + reset.  */
/* Differs from L220 (single 7-gear count on one keypad) and L312       */
/* (color order buttons): three-category visual search counting with    */
/* per-category digit rows.                                             */
/* FULL VISUAL REBUILD: clean station composition — riveted mural panel */
/* (left) with the 12 shapes well spread, a COMPLETE robot standing on */
/* the floor, a proper sliding door, and a wide kid-friendly keypad     */
/* (three category columns × 3-digit grids) under the door.             */
/* ------------------------------------------------------------------ */

const CODE = [5, 3, 4];
const DIGITS = [1, 2, 3, 4, 5, 6];

/* wall mural shapes (percent space 0..100) — types: s star, p planet, m moon
   exact counts: 5 stars, 3 planets, 4 moons → code 5-3-4 */
const MURAL: Array<{ t: "s" | "p" | "m"; l: number; tp: number; w: number }> = [
  { t: "s", l: 8, tp: 16, w: 7 },
  { t: "p", l: 24, tp: 26, w: 8 },
  { t: "m", l: 40, tp: 20, w: 5 },
  { t: "s", l: 30, tp: 10, w: 5 },
  { t: "p", l: 72, tp: 10, w: 9 },
  { t: "m", l: 84, tp: 30, w: 5.5 },
  { t: "s", l: 56, tp: 14, w: 6.5 },
  { t: "s", l: 16, tp: 42, w: 5.5 },
  { t: "p", l: 66, tp: 40, w: 8.5 },
  { t: "m", l: 12, tp: 62, w: 6 },
  { t: "s", l: 44, tp: 38, w: 6 },
  { t: "m", l: 58, tp: 62, w: 4.5 },
];

const MuralShape = ({ t }: { t: "s" | "p" | "m" }) => {
  if (t === "s")
    return (
      <svg viewBox="0 0 24 24" className="block w-full">
        <path d="M12 0 L14.5 9 L24 12 L14.5 15 L12 24 L9.5 15 L0 12 L9.5 9 Z" fill="#FFD154" stroke="#C9A227" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M12 6 L13.2 10.8 L18 12 L13.2 13.2 L12 18 L10.8 13.2 L6 12 L10.8 10.8 Z" fill="#FFF3D6" opacity="0.75" />
      </svg>
    );
  if (t === "p")
    return (
      <svg viewBox="0 0 24 24" className="block w-full">
        <ellipse cx="12" cy="12" rx="11" ry="3.4" fill="none" stroke="#F0A45C" strokeWidth="2" transform="rotate(-14 12 12)" />
        <circle cx="12" cy="12" r="8" fill="#7FCB8F" stroke="#3E7E50" strokeWidth="1.8" />
        <path d="M6.5 9 Q12 12.5 17.5 9 M6.5 15 Q12 11.5 17.5 15" fill="none" stroke="#3E7E50" strokeWidth="1" opacity="0.5" />
      </svg>
    );
  return (
    <svg viewBox="0 0 24 24" className="block w-full">
      <circle cx="12" cy="12" r="9" fill="#ECEFF1" stroke="#78909C" strokeWidth="1.8" />
      <circle cx="9" cy="10" r="2.2" fill="#B9B9C9" stroke="#90A4AE" strokeWidth="0.8" />
      <circle cx="15" cy="14" r="1.7" fill="#B9B9C9" stroke="#90A4AE" strokeWidth="0.8" />
      <circle cx="14" cy="8" r="1.2" fill="#CFD4DB" />
    </svg>
  );
};

export default function Level318({ lang, solved, onSolved, onMistake, onProgress, hintPulse }: LevelProps) {
  const [slots, setSlots] = useState<number[]>([0, 0, 0]);
  const [checked, setChecked] = useState<"idle" | "wrong" | "right">("idle");
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const doneRef = useRef(false);
  const fa = lang === "fa";

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const setDigit = (row: number, d: number) => {
    if (doneRef.current || solved || open) return;
    const ns = [...slots];
    ns[row] = d;
    setSlots(ns);
    sfx.tick();
    setChecked("idle");
    if (ns.every((v) => v > 0)) {
      timers.current.push(
        setTimeout(() => {
          if (ns.every((v, i) => v === CODE[i])) {
            setChecked("right");
            setOpen(true);
            sfx.unlock();
            onProgress(1);
            timers.current.push(setTimeout(() => sfx.chime(), 500));
            timers.current.push(setTimeout(() => sfx.sparkle(), 1200));
            timers.current.push(setTimeout(() => sfx.fanfare(), 1600));
            timers.current.push(
              setTimeout(() => {
                setDone(true);
                onSolved();
              }, 2300)
            );
          } else {
            setChecked("wrong");
            sfx.fail();
            onMistake({
              fa: "شمارش‌ها درست نیست؛ دوباره بشمار!",
              en: "Those counts are off; count again!",
            });
            timers.current.push(
              setTimeout(() => {
                setChecked("idle");
                setSlots([0, 0, 0]);
              }, 700)
            );
          }
        }, 350)
      );
    } else {
      onProgress(0.2 + ns.filter((v) => v > 0).length * 0.15);
    }
  };

  const rowLabel = (i: number) =>
    fa ? (i === 0 ? "ستاره‌ها" : i === 1 ? "سیاره‌ها" : "ماه‌ها") : i === 0 ? "stars" : i === 1 ? "planets" : "moons";

  const hlRow = (i: number) => hintPulse > 0 && !solved && !done && slots[i] === 0;

  return (
    <Scene bg="linear-gradient(180deg,#1C2536 0%,#2D3A54 55%,#1C2536 100%)">
      {/* distant stars on the station wall */}
      {[
        { l: "4%", t: "3%" },
        { l: "30%", t: "2%" },
        { l: "52%", t: "2.5%" },
        { l: "72%", t: "1.5%" },
        { l: "93%", t: "3%" },
        { l: "96%", t: "55%" },
        { l: "2%", t: "40%" },
      ].map((s, i) => (
        <svg key={i} viewBox="0 0 12 12" className="pointer-events-none absolute" style={{ left: s.l, top: s.t, width: "1.2%", opacity: 0.5, animation: `breathe ${1.3 + (i % 3) * 0.3}s ${i * 0.2}s ease-in-out infinite` }} aria-hidden>
          <path d="M6 0 L7.4 4.6 L12 6 L7.4 7.4 L6 12 L4.6 7.4 L0 6 L4.6 4.6 Z" fill="#B0BEC5" />
        </svg>
      ))}

      {/* floor plate */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0" style={{ height: "5.5%", background: "linear-gradient(180deg,#37475F 0%,#26303F 100%)", borderTop: "4px solid #4E617D" }} aria-hidden />

      {/* ============ mural wall (count me!) ============ */}
      <div
        className="absolute"
        style={{
          left: "2.5%",
          top: "5%",
          width: "42%",
          height: "66%",
          background: "linear-gradient(180deg,#49596C 0%,#3F4E60 100%)",
          borderRadius: 18,
          border: "4px solid #7E93A8",
          boxShadow: "inset 0 0 0 6px #35414F, inset 0 0 40px rgba(0,0,0,0.25), 0 6px 14px rgba(0,0,0,0.3)",
        }}
        aria-hidden
      >
        {/* rivets around the frame */}
        {["8px", "calc(50% - 4px)", "calc(100% - 16px)"].map((t, r) =>
          ["8px", "calc(50% - 4px)", "calc(100% - 16px)"].map((l, c) => (
            <span key={`rv${r}-${c}`} className="absolute rounded-full" style={{ left: l, top: t, width: 7, height: 7, background: "#8FA6B8", border: "2px solid #5E7386", transform: "translate(-50%,-50%)" }} />
          ))
        )}
        {MURAL.map((m, i) => (
          <div key={i} className="pointer-events-none absolute" style={{ left: `${m.l}%`, top: `${m.tp}%`, width: `${m.w}%`, filter: "drop-shadow(0 2px 2px rgba(0,0,0,0.35))" }}>
            <MuralShape t={m.t} />
          </div>
        ))}
        <div className="absolute" style={{ left: "50%", bottom: "5%", transform: "translateX(-50%)" }}>
          <span className="whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-black" style={{ background: "rgba(0,0,0,0.3)", color: "#B0BEC5" }}>
            {fa ? "دیوار ایستگاه" : "station wall"}
          </span>
        </div>
      </div>

      {/* ============ the complete little robot on the floor ============ */}
      <div className="pointer-events-none absolute" style={{ left: "10%", top: "72.5%", width: "18%" }} aria-hidden>
        <svg viewBox="0 0 100 120" className="block w-full">
          <ellipse cx="50" cy="114" rx="34" ry="5" fill="#141B26" opacity="0.55" />
          {/* antenna */}
          <line x1="50" y1="16" x2="50" y2="6" stroke="#8FA6B8" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="50" cy="4" r="4" fill="#EF5350" stroke="#8FA6B8" strokeWidth="2" style={{ animation: "breathe 1.1s ease-in-out infinite" }} />
          {/* head */}
          <rect x="28" y="14" width="44" height="30" rx="12" fill="#CFD8DC" stroke="#5D7482" strokeWidth="4" />
          <rect x="24" y="22" width="5" height="12" rx="2.5" fill="#8FA6B8" stroke="#5D7482" strokeWidth="2" />
          <rect x="71" y="22" width="5" height="12" rx="2.5" fill="#8FA6B8" stroke="#5D7482" strokeWidth="2" />
          <circle cx="41" cy="28" r="4.5" fill="#1E6B66" stroke="#37474F" strokeWidth="1.6" />
          <circle cx="59" cy="28" r="4.5" fill="#1E6B66" stroke="#37474F" strokeWidth="1.6" />
          <circle cx="42.5" cy="26.5" r="1.4" fill="#FAFAFA" />
          <circle cx="60.5" cy="26.5" r="1.4" fill="#FAFAFA" />
          <path d="M 45 37 q 5 4 10 0" fill="none" stroke="#5D7482" strokeWidth="2.6" strokeLinecap="round" />
          {/* neck */}
          <rect x="45" y="44" width="10" height="6" rx="3" fill="#8FA6B8" />
          {/* body */}
          <rect x="24" y="50" width="52" height="42" rx="14" fill="#B0BEC5" stroke="#5D7482" strokeWidth="4" />
          <rect x="35" y="58" width="30" height="14" rx="4" fill="#37474F" />
          <circle cx="43" cy="65" r="3.4" fill="#EF5350" stroke="#26343B" strokeWidth="1.4" style={{ animation: "breathe 1s ease-in-out infinite" }} />
          <circle cx="57" cy="65" r="3.4" fill="#FFD154" stroke="#26343B" strokeWidth="1.4" style={{ animation: "breathe 1.2s ease-in-out infinite" }} />
          <line x1="32" y1="80" x2="68" y2="80" stroke="#78909C" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
          {/* arms */}
          <rect x="12" y="54" width="10" height="26" rx="5" fill="#90A4AE" stroke="#5D7482" strokeWidth="2.4" />
          <rect x="78" y="54" width="10" height="26" rx="5" fill="#90A4AE" stroke="#5D7482" strokeWidth="2.4" />
          <circle cx="17" cy="84" r="5" fill="#78909C" stroke="#5D7482" strokeWidth="2.4" />
          <circle cx="83" cy="84" r="5" fill="#78909C" stroke="#5D7482" strokeWidth="2.4" />
          {/* legs + feet */}
          <rect x="33" y="92" width="12" height="12" rx="5" fill="#78909C" stroke="#5D7482" strokeWidth="2.4" />
          <rect x="55" y="92" width="12" height="12" rx="5" fill="#78909C" stroke="#5D7482" strokeWidth="2.4" />
          <rect x="28" y="103" width="20" height="8" rx="4" fill="#546E7A" stroke="#37474F" strokeWidth="2" />
          <rect x="52" y="103" width="20" height="8" rx="4" fill="#546E7A" stroke="#37474F" strokeWidth="2" />
        </svg>
      </div>

      {/* ============ the sliding door ============ */}
      <div className="absolute" style={{ left: "55.5%", top: "5%", width: "29%", height: "60%" }}>
        {/* frame */}
        <div className="absolute inset-0" style={{ background: "#16202A", borderRadius: 16, border: "5px solid #7E93A8", overflow: "hidden", boxShadow: "0 6px 14px rgba(0,0,0,0.3)" }} aria-hidden>
          <div
            style={{
              height: "100%",
              background: "linear-gradient(180deg,#54688A 0%,#4A5A78 60%,#3E4C66 100%)",
              border: "3px solid #37475F",
              borderRadius: 10,
              transition: "transform 1s ease-in-out",
              transform: open ? "translateY(-96%)" : "translateY(0)",
            }}
          >
            <div className="absolute" style={{ left: "30%", top: "12%", width: "40%", height: "26%", background: "#B3E5FC", borderRadius: 999, opacity: 0.75, border: "3px solid rgba(255,255,255,0.45)" }} aria-hidden />
            <div className="absolute" style={{ right: "8%", top: "52%", width: "10%", aspectRatio: "1 / 1", background: "#FFD154", borderRadius: 999, border: "3px solid #C9A227" }} aria-hidden />
            <div className="absolute" style={{ left: "10%", right: "10%", top: "78%", height: "6%", background: "repeating-linear-gradient(45deg, #FFD154 0 8px, #37475F 8px 16px)", borderRadius: 4, opacity: 0.85 }} aria-hidden />
          </div>
          {open && <div className="absolute" style={{ inset: "8% 10%", background: "radial-gradient(circle, #FFF3D6 0%, rgba(255,243,214,0.25) 60%, transparent 100%)", animation: "pop-in .6s ease both" }} aria-hidden />}
        </div>
      </div>

      {/* ============ keypad console (under the door) ============ */}
      <div
        className="absolute flex items-stretch justify-between gap-1.5"
        style={{
          left: "46%",
          top: "68%",
          width: "48%",
          height: "28%",
          background: "#324050",
          borderRadius: 16,
          border: `4px solid ${checked === "wrong" ? "#EF5350" : open ? "#66BB6A" : "#1E6B66"}`,
          boxShadow: open ? "0 0 16px #66BB6A" : "0 6px 14px rgba(0,0,0,0.3)",
          padding: 6,
          animation: checked === "wrong" ? "shake-hard .5s ease" : undefined,
        }}
      >
        {[0, 1, 2].map((row) => (
          <div
            key={row}
            className="flex flex-1 flex-col items-center justify-between rounded-xl"
            style={{ background: "#22303C", border: "2px solid #3E5266", padding: 4, filter: hlRow(row) ? "drop-shadow(0 0 12px #FFD154)" : undefined }}
          >
            <div className="flex w-full items-center justify-center gap-1" style={{ height: "34%" }}>
              <div style={{ width: "26%", animation: checked === "wrong" ? "shake-hard .5s ease" : undefined }}>
                <MuralShape t={row === 0 ? "s" : row === 1 ? "p" : "m"} />
              </div>
              <span className="whitespace-nowrap text-[9px] font-black leading-none" style={{ color: slots[row] > 0 ? "#FFD154" : "#8FA6B8" }}>
                {rowLabel(row)}
              </span>
            </div>
            <div className="grid w-full grid-cols-3 gap-1" style={{ height: "62%" }}>
              {DIGITS.map((d) => {
                const active = slots[row] === d;
                return (
                  <button
                    key={d}
                    onClick={() => setDigit(row, d)}
                    disabled={solved || open || done}
                    aria-label={fa ? `${rowLabel(row)}: ${d}` : `${rowLabel(row)}: ${d}`}
                    className="block cursor-pointer border-none p-0"
                    style={{
                      borderRadius: 7,
                      background: active ? "#FFD154" : "#1A2530",
                      color: active ? "#4A3660" : "#B0BEC5",
                      border: `2px solid ${active ? "#C9A227" : "#3E5266"}`,
                      fontSize: "clamp(10px, 1.6vw, 15px)",
                      fontWeight: 900,
                    }}
                  >
                    {d.toLocaleString("fa-IR")}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* celebration */}
      {done && (
        <>
          <div className="pointer-events-none absolute z-40 w-fit px-4 py-1.5" style={{ left: "50%", top: "2.5%", transform: "translateX(-50%)", background: "#66BB6A", color: "#fff", border: "3px solid #3E8E44", borderRadius: 999, animation: "pop-in .4s ease both", whiteSpace: "nowrap" }} role="status">
            <span className="text-sm font-black">{fa ? "رمز درست بود!" : "Code accepted!"}</span>
          </div>
          {[0, 1, 2, 3].map((i) => (
            <svg key={i} viewBox="0 0 16 16" className="pointer-events-none absolute z-40 w-[3.4%]" style={{ left: `${14 + i * 22}%`, top: "8%", animation: `confetti-fall 1.5s ${i * 0.15}s ease-in forwards` }} aria-hidden>
              <rect x="2" y="2" width="10" height="10" rx="3" fill={["#FFD154", "#7FCB8F", "#B3E5FC", "#FFF59D"][i]} stroke="#3E8E44" strokeWidth="1.6" />
            </svg>
          ))}
        </>
      )}
    </Scene>
  );
}
