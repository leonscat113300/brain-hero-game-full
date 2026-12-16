"use client";

import React, { useEffect, useRef, useState } from "react";
import type { LevelProps } from "@/lib/game/types";
import { Scene, sfx } from "./shared";

/* ------------------------------------------------------------------ */
/* Level 551 — The Three Doors («سه در»). DOCX (551):                   */
/* «استاد معماها سه در نشان می‌دهد؛ فقط یکی به خروجی می‌رسد» — check    */
/* the writing on each door and pick the one whose sentence MATCHES    */
/* the environment signs.                                              */
/* Concrete evidence: door 1 carries a cobweb (so «I open every day!»  */
/* is a lie), door 2 carries a real heavy padlock (so «my lock is only */
/* decorative!» is a lie), door 3 has fresh footprints leading to it   */
/* (so «the exit is behind me; the footprints reach me» is TRUE).      */
/* Mechanic: Statement-Sign Consistency Pick (medium). Final Trial.    */
/* SCENE (rebuilt): a torch-lit castle corridor — pastel brick wall,   */
/* flagstone floor, three arched wooden doors with iron hinges; a      */
/* cobweb + spider on door 1, a heavy chained padlock on door 2, and   */
/* fresh footprints leading to door 3 (which glows open on win).       */
/* INTERACTION: tap a door — wrong doors get contradiction toasts,     */
/* the consistent door opens with light.                               */
/* WIN: light burst in door 3, banner + confetti. hintPulse: door 3.   */
/* DIFFERS from Mirror-Slide Hidden Door / Gate Reflection: pure        */
/* sentence-vs-evidence inference, no physical manipulation.           */
/* ------------------------------------------------------------------ */

const pctX = (x: number) => (x / 900) * 96 + 2;
const pctY = (y: number) => (y / 460) * 82 + 2;
const CONFETTI_COLORS = ["#827717", "#FFD154", "#C9A227", "#AFA02C"];
const INK = "#3B2E5A";

const DOORS = [
  {
    x: 200,
    plaque: { fa: "من هر روز باز می‌شوم!", en: "I open every day!" },
    lie: { fa: "تار عنکبوت خلافش را ثابت می‌کند؛ این در مدت‌ها بسته بوده!", en: "The cobweb proves otherwise — this door has been shut for ages!" },
  },
  {
    x: 450,
    plaque: { fa: "قفل من فقط تزئینی است!", en: "My lock is only decorative!" },
    lie: { fa: "این قفل خیلی واقعی و خیلی سنگین است!", en: "That lock is very real — and very heavy!" },
  },
  {
    x: 700,
    plaque: { fa: "خروجی پشت من است؛ ردپاها به من می‌رسند.", en: "The exit is behind me; the footprints reach me." },
  },
];

export default function Level551({ lang, solved, onSolved, onMistake, onProgress, hintPulse }: LevelProps) {
  const fa = lang === "fa";
  const [celebrate, setCelebrate] = useState(() => solved);
  const [toast, setToast] = useState<{ fa: string; en: string } | null>(null);
  const lastWrongRef = useRef(0);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
  }, []);

  function wrong(msg: { fa: string; en: string }) {
    const now = Date.now();
    if (now - lastWrongRef.current < 600) return;
    lastWrongRef.current = now;
    sfx.fail();
    setToast(msg);
    timers.current.push(window.setTimeout(() => setToast(null), 2200));
    onMistake(msg);
  }

  function win() {
    setCelebrate(true);
    onProgress(1);
    sfx.unlock();
    sfx.whoosh();
    timers.current.push(window.setTimeout(() => sfx.chime(), 700));
    timers.current.push(window.setTimeout(() => sfx.fanfare(), 1050));
    timers.current.push(window.setTimeout(() => onSolved(), 2000));
  }

  function pick(i: number) {
    if (solved || celebrate) return;
    if (i === 2) {
      sfx.pop();
      onProgress(0.5);
      timers.current.push(window.setTimeout(() => win(), 800));
    } else {
      const lie = DOORS[i].lie;
      if (lie) wrong(lie);
    }
  }

  const frozen = solved || celebrate;
  const hl = hintPulse > 0 && !frozen;

  return (
    <Scene bg="#F4F1DC">
      <style>{`
        @keyframes l551-hint { 0%,100% { box-shadow: 0 0 3px rgba(59,46,90,.4); } 50% { box-shadow: 0 0 18px #FFD154; } }
        @keyframes l551-glow { 0%,100% { opacity: .55; } 50% { opacity: .95; } }
      `}</style>

      <div className="absolute" style={{ left: "2%", right: "2%", top: "2%", bottom: "2%" }}>
        <svg viewBox="0 0 900 460" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
          <rect x="6" y="6" width="888" height="448" rx="30" fill="#E7E2C8" stroke={INK} strokeWidth="7" />
          {/* brick wall */}
          {Array.from({ length: 5 }, (_, r) =>
            Array.from({ length: 7 }, (_, c) => (
              <rect key={`br${r}-${c}`} x={16 + c * 126 + (r % 2) * 63} y={18 + r * 58} width="118" height="52" rx="8" fill="#F1ECDC" opacity="0.8" />
            ))
          )}
          {/* floor of flagstones */}
          <rect x="6" y="318" width="888" height="136" rx="24" fill="#D9CFA6" />
          {Array.from({ length: 3 }, (_, r) =>
            Array.from({ length: 8 }, (_, c) => (
              <rect key={`fg${r}-${c}`} x={18 + c * 110 + (r % 2) * 55} y={326 + r * 42} width="100" height="36" rx="8" fill="#D2C795" />
            ))
          )}

          {DOORS.map((d, i) => {
            const x1 = d.x - 55;
            const x2 = d.x + 55;
            const open = i === 2 && celebrate;
            return (
              <g key={`d${i}`}>
                {/* arch frame */}
                <path d={`M ${x1} 318 L ${x1} 212 Q ${x1} 172 ${d.x - 32} 172 L ${d.x + 32} 172 Q ${x2} 172 ${x2} 212 L ${x2} 318 Z`} fill={open ? "#FFD154" : "#8D6E3F"} stroke="#5d4700" strokeWidth="6" />
                {/* inner plank panel */}
                <path d={`M ${x1 + 11} 318 L ${x1 + 11} 216 Q ${x1 + 11} 184 ${d.x - 24} 184 L ${d.x + 24} 184 Q ${x2 - 11} 184 ${x2 - 11} 216 L ${x2 - 11} 318 Z`} fill={open ? "#FFE792" : "#A5814F"} stroke="#5d4700" strokeWidth="3" style={open ? { animation: "l551-glow 1.2s ease-in-out infinite" } : undefined} />
                {/* plank lines + iron hinges */}
                {!open && (
                  <g>
                    <g stroke="#7A5F38" strokeWidth="3">
                      <line x1={d.x - 26} y1="196" x2={d.x - 26} y2="310" />
                      <line x1={d.x + 26} y1="196" x2={d.x + 26} y2="310" />
                      <line x1={x1 + 11} y1="236" x2={x2 - 11} y2="236" />
                      <line x1={x1 + 11} y1="282" x2={x2 - 11} y2="282" />
                    </g>
                    <rect x={x1 + 5} y="224" width="16" height="9" rx="3" fill="#5d4700" />
                    <rect x={x2 - 21} y="224" width="16" height="9" rx="3" fill="#5d4700" />
                    <rect x={x1 + 5} y="298" width="16" height="9" rx="3" fill="#5d4700" />
                    <rect x={x2 - 21} y="298" width="16" height="9" rx="3" fill="#5d4700" />
                  </g>
                )}
                {/* knob */}
                <circle cx={d.x + 34} cy="250" r="7" fill="#FFD154" stroke="#C9A227" strokeWidth="3" />

                {/* door 1 cobweb + spider */}
                {i === 0 && (
                  <g>
                    <g stroke="#EDE6D2" strokeWidth="2.5" fill="none">
                      <line x1={x1} y1="172" x2={x1 + 40} y2="214" />
                      <line x1={x1} y1="172" x2={x1 + 20} y2="230" />
                      <line x1={x1} y1="172" x2={x1 + 44} y2="188" />
                      <path d={`M ${x1 + 14} 186 Q ${x1 + 24} 194 ${x1 + 28} 206`} />
                      <path d={`M ${x1 + 26} 180 Q ${x1 + 34} 190 ${x1 + 36} 200`} />
                      <path d={`M ${x1 + 34} 176 Q ${x1 + 40} 182 ${x1 + 42} 188`} />
                    </g>
                    <g>
                      <circle cx={x1 + 30} cy="210" r="6" fill={INK} />
                      <circle cx={x1 + 30} cy="204" r="3.5" fill={INK} />
                      <g stroke={INK} strokeWidth="1.6" strokeLinecap="round">
                        <line x1={x1 + 25} y1="206" x2={x1 + 18} y2="200" />
                        <line x1={x1 + 25} y1="212" x2={x1 + 18} y2="218" />
                        <line x1={x1 + 35} y1="206" x2={x1 + 42} y2="200" />
                        <line x1={x1 + 35} y1="212" x2={x1 + 42} y2="218" />
                      </g>
                    </g>
                  </g>
                )}

                {/* door 2 heavy chained padlock */}
                {i === 1 && (
                  <g>
                    <path d={`M ${d.x - 26} 258 q 26 14 52 0`} fill="none" stroke="#5d4700" strokeWidth="8" strokeLinecap="round" />
                    <path d={`M ${d.x - 12} 274 v -12 q 0 -12 12 -12 q 12 0 12 12 v 12`} fill="none" stroke="#5d4700" strokeWidth="7" />
                    <rect x={d.x - 20} y="274" width="40" height="30" rx="8" fill="#FFD154" stroke="#C9A227" strokeWidth="4" />
                    <circle cx={d.x} cy="288" r="5" fill="#5d4700" />
                    <rect x={d.x - 6} y="283" width="12" height="9" rx="3" fill="none" stroke="#5d4700" strokeWidth="2.5" />
                  </g>
                )}

                {/* door 3 light rays when open */}
                {open && (
                  <g stroke="#FFF3CD" strokeWidth="4" strokeLinecap="round" opacity="0.85">
                    <line x1={d.x} y1="220" x2={d.x} y2="300" />
                    <line x1={d.x - 18} y1="238" x2={d.x + 18} y2="282" />
                    <line x1={d.x + 18} y1="238" x2={d.x - 18} y2="282" />
                  </g>
                )}
              </g>
            );
          })}

          {/* wall torches */}
          {[92, 808].map((tx, k) => (
            <g key={`tr${k}`}>
              <rect x={tx - 5} y="130" width="10" height="26" rx="4" fill="#8C5A2B" stroke={INK} strokeWidth="3" />
              <ellipse cx={tx} cy="120" rx="9" ry="14" fill="#FFD154" stroke="#C9A227" strokeWidth="3" style={{ animation: "l551-glow 1.6s ease-in-out infinite" }} />
            </g>
          ))}

          {/* footprints leading to door 3 */}
          {[
            [420, 396, -30], [470, 380, -12], [520, 366, 0], [570, 356, 8], [620, 350, 14], [662, 346, 18],
          ].map(([fx, fy, rot], i) => (
            <ellipse key={`fp${i}`} cx={fx} cy={fy} rx="8" ry="13" fill="#6B5A33" transform={`rotate(${rot} ${fx} ${fy})`} opacity={i % 2 ? 0.75 : 0.95} />
          ))}
        </svg>
      </div>

      {/* question chip */}
      <div className="pointer-events-none absolute" style={{ left: 0, right: 0, top: "3.5%", margin: "0 auto", width: "fit-content", zIndex: 16, whiteSpace: "nowrap" }} role="status">
        <span className="block rounded-full px-4 py-1.5 text-xs font-black" style={{ background: "#FFF8E1", border: `3px solid ${INK}`, color: INK }} dir={fa ? "rtl" : "ltr"}>
          {fa ? "کدام در جمله‌ای دارد که با محیطش سازگار است؟" : "Which door's claim matches the evidence?"}
        </span>
      </div>

      {/* door tap zones */}
      {DOORS.map((d, i) => (
        <button
          key={`dz${i}`}
          type="button"
          onClick={() => pick(i)}
          disabled={frozen}
          aria-label={fa ? `در ${i + 1}` : `door ${i + 1}`}
          className="absolute block rounded-2xl border-0 bg-transparent p-0 transition-transform active:scale-105"
          style={{
            left: `${pctX(d.x)}%`,
            top: `${pctY(250)}%`,
            width: 76,
            height: 106,
            transform: "translate(-50%, -50%)",
            zIndex: 22,
            cursor: frozen ? "default" : "pointer",
            animation: hl && i === 2 ? "l551-hint 1.1s ease-in-out infinite" : undefined,
          }}
        />
      ))}

      {/* plaques */}
      {DOORS.map((d, i) => (
        <div key={`pl${i}`} className="pointer-events-none absolute" style={{ left: `${pctX(d.x)}%`, top: `${pctY(372)}%`, width: 116, transform: "translate(-50%, -50%)", zIndex: 18 }} role="status">
          <span className="block rounded-lg px-1 py-0.5 text-center text-[7.5px] font-black leading-[10px]" style={{ background: "#FFFDF5", border: "2px solid #827717", color: "#5a5233" }} dir={fa ? "rtl" : "ltr"}>
            {fa ? d.plaque.fa : d.plaque.en}
          </span>
        </div>
      ))}

      {/* door numbers */}
      {DOORS.map((d, i) => (
        <div key={`dn${i}`} className="pointer-events-none absolute" style={{ left: `${pctX(d.x)}%`, top: `${pctY(160)}%`, transform: "translate(-50%, -50%)", zIndex: 18 }} aria-hidden>
          <span className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-black" style={{ background: "#827717", color: "#FFF7DE" }}>
            {i + 1}
          </span>
        </div>
      ))}

      {/* toast bubble */}
      {toast && (
        <div className="pointer-events-none absolute z-40 px-4 py-1.5" style={{ left: 0, right: 0, top: "86%", margin: "0 auto", width: "fit-content", background: "#FFF8E1", border: "3px solid #E57373", borderRadius: 999, animation: "pop-in .35s ease both", whiteSpace: "nowrap" }} role="status">
          <span className="text-xs font-black text-[#BF360C]" dir={fa ? "rtl" : "ltr"}>
            {fa ? toast.fa : toast.en}
          </span>
        </div>
      )}

      {/* celebration */}
      {celebrate && (
        <>
          <div className="pointer-events-none absolute z-40 px-4 py-1.5" style={{ left: 0, right: 0, top: "2.5%", margin: "0 auto", width: "fit-content", background: "#FFD154", color: "#4E342E", border: "3px solid #C9A227", borderRadius: 999, animation: "pop-in .4s ease both", whiteSpace: "nowrap" }} role="status">
            <span className="text-sm font-black" dir={fa ? "rtl" : "ltr"}>
              {fa ? "راه خروج پیدا شد!" : "The exit is found!"}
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
