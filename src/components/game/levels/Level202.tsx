"use client";

import { useRef, useState } from "react";
import type { LevelProps } from "@/lib/game/types";
import { Scene, sfx } from "./shared";

/* ------------------------------------------------------------------ */
/* Level 202 — The Color Solutions. DOCX: کدام محلول رنگ قرمز تولید    */
/* می‌کند؟ / ترکیب رنگ. Bottles: magenta, yellow, teal (decoy), orange */
/* (decoy). Pour into the big flask: {magenta, yellow} → pure RED win; */
/* any other pair → muddy color, the flask washes out (mistake).       */
/* ------------------------------------------------------------------ */

type Sol = "magenta" | "yellow" | "teal" | "orange";

interface BottleSpec {
  id: Sol;
  color: string;
  deep: string;
  fa: string;
  en: string;
}

const BOTTLES: BottleSpec[] = [
  { id: "magenta", color: "#E05AC8", deep: "#B23A9E", fa: "ارغوانی", en: "magenta" },
  { id: "yellow", color: "#FFE066", deep: "#E8B940", fa: "زرد", en: "yellow" },
  { id: "teal", color: "#1EC8CF", deep: "#149BA0", fa: "فیروزه‌ای", en: "teal" },
  { id: "orange", color: "#FFA94D", deep: "#D97E22", fa: "نارنجی", en: "orange" },
];

const RED = "#E02B2B";

function mixColor(set: Sol[]): string | null {
  const s = new Set(set);
  if (s.size === 1) return BOTTLES.find((b) => b.id === set[0])!.color;
  if (s.size === 2 && s.has("magenta") && s.has("yellow")) return RED; // the answer
  return "#8A7A6B"; // muddy wash
}

function BottleSvg({ b, pouring }: { b: BottleSpec; pouring?: boolean }) {
  return (
    <svg viewBox="0 0 46 86" className="block w-full" aria-hidden>
      <rect x="16" y="4" width="14" height="10" rx="4" fill={b.deep} stroke="#3B2E5A" strokeWidth="2.6" />
      <path d="M14 14 L32 14 L40 46 L40 74 Q40 80 34 80 L12 80 Q6 80 6 74 L6 46 Z" fill="#FFFFFF" stroke="#3B2E5A" strokeWidth="3" strokeLinejoin="round" />
      <path d="M9 52 L37 52 L38 72 Q38 76 33 76 L13 76 Q8 76 8 72 Z" fill={b.color} stroke={b.deep} strokeWidth="2" />
      <rect x="10" y="26" width="26" height="14" rx="6" fill={b.color} opacity="0.85" />
      {pouring && <path d="M23 80 v14" stroke={b.color} strokeWidth="7" strokeLinecap="round" />}
    </svg>
  );
}

function FlaskSvg({ fill, level, swirl }: { fill: string | null; level: number; swirl: boolean }) {
  return (
    <svg viewBox="0 0 160 170" className="block w-full" aria-hidden>
      {/* neck */}
      <rect x="66" y="6" width="28" height="46" rx="8" fill="#FFFFFF" stroke="#3B2E5A" strokeWidth="3" />
      <rect x="58" y="2" width="44" height="12" rx="6" fill="#E4DEF2" stroke="#3B2E5A" strokeWidth="3" />
      {/* erlenmeyer body */}
      <path d="M66 52 L18 146 Q10 160 26 160 L134 160 Q150 160 142 146 L94 52 Z" fill="#FFFFFF" stroke="#3B2E5A" strokeWidth="3.4" strokeLinejoin="round" />
      {/* liquid */}
      {fill && (
        <path
          d="M60 84 L28 144 Q24 152 34 152 L126 152 Q136 152 132 144 L100 84 Z"
          fill={fill}
          stroke="#3B2E5A"
          strokeWidth="0"
          opacity="0.92"
          style={{
            transformOrigin: "80px 152px",
            animation: swirl ? "spin 0.9s ease" : undefined,
            transform: `scaleY(${0.35 + 0.65 * level})`,
            transition: "fill .5s ease, transform .4s ease",
          }}
        />
      )}
      {swirl && (
        <g opacity="0.85">
          <path d="M46 130 Q80 108 114 130" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
          <path d="M52 142 Q80 124 108 142" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.5" />
        </g>
      )}
      {/* measurement ticks */}
      <path d="M42 132 h10 M50 118 h8" stroke="#3B2E5A" strokeWidth="2.4" strokeLinecap="round" opacity="0.5" />
    </svg>
  );
}

export default function Level202({ lang, solved, onSolved, onMistake, onProgress, hintPulse }: LevelProps) {
  const [drag, setDrag] = useState<{ id: Sol; dx: number; dy: number } | null>(null);
  const [mix, setMix] = useState<Sol[]>([]);
  const [pouring, setPouring] = useState<Sol | null>(null);
  const [swirl, setSwirl] = useState(false);
  const [done, setDone] = useState(false);
  const doneRef = useRef(false);
  const dragRef = useRef<HTMLDivElement | null>(null);
  const flaskRef = useRef<HTMLDivElement | null>(null);
  const start = useRef({ px: 0, py: 0 });
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const fa = lang === "fa";

  const fill = mix.length ? mixColor(mix) : null;
  const level = Math.min(1, mix.length / 2);

  const onDown = (e: React.PointerEvent, id: Sol) => {
    if (solved || doneRef.current || pouring) return;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    start.current = { px: e.clientX, py: e.clientY };
    setDrag({ id, dx: 0, dy: 0 });
    sfx.pop();
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag) return;
    setDrag({ ...drag, dx: e.clientX - start.current.px, dy: e.clientY - start.current.py });
  };
  const onUp = () => {
    if (!drag) return;
    const b = dragRef.current?.getBoundingClientRect();
    const f = flaskRef.current?.getBoundingClientRect();
    const hit = b && f && b.left + b.width / 2 >= f.left - 24 && b.left + b.width / 2 <= f.right + 24 && b.top + b.height / 2 >= f.top - 30 && b.top + b.height / 2 <= f.bottom + 24;
    const id = drag.id;
    setDrag(null);
    if (!hit) {
      sfx.fail();
      return;
    }
    // pouring animation, then evaluate the mix
    setPouring(id);
    sfx.whoosh();
    timers.current.push(
      setTimeout(() => {
        setPouring(null);
        if (mix.includes(id)) return; // same solution again: nothing changes
        const next = [...mix, id];
        setMix(next);
        if (new Set(next).size === 2 && next.includes("magenta") && next.includes("yellow")) {
          doneRef.current = true;
          setSwirl(true);
          sfx.unlock();
          onProgress(0.85);
          timers.current.push(setTimeout(() => sfx.chime(), 700));
          timers.current.push(setTimeout(() => sfx.fanfare(), 1200));
          timers.current.push(
            setTimeout(() => {
              onProgress(1);
              setDone(true);
              onSolved();
            }, 2000)
          );
        } else if (new Set(next).size >= 2) {
          // a doomed combo: wash it out after showing the muddy color
          sfx.fail();
          timers.current.push(
            setTimeout(() => {
              setMix([]);
              onMistake({
                fa: "این ترکیب قرمز نمی‌شود؛ محلول‌ها را دور ریختیم و دوباره امتحان کن!",
                en: "That mix is not red — the flask washed itself out. Try again!",
              });
            }, 650)
          );
        }
      }, 600)
    );
  };

  return (
    <Scene bg="linear-gradient(180deg,#E7F4F2 0%,#D5EAE6 100%)">
      {/* shelf with the four bottles */}
      <div className="absolute inset-x-0 flex justify-center gap-[4%]" style={{ top: "9%", padding: "0 10%" }}>
        {BOTTLES.map((b, i) => {
          const isDragging = drag?.id === b.id;
          return (
            <div
              key={b.id}
              ref={isDragging ? dragRef : undefined}
              role="button"
              aria-label={fa ? `محلول ${b.fa}` : `${b.en} solution`}
              onPointerDown={(e) => onDown(e, b.id)}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              className="cursor-grab"
              style={{
                width: "13%",
                touchAction: "none",
                zIndex: isDragging ? 50 : 30,
                position: "relative",
                transform: isDragging ? `translate(${drag!.dx}px, ${drag!.dy}px)` : `rotate(${i % 2 === 0 ? -3 : 3}deg)`,
                transition: isDragging ? "none" : "transform .25s ease",
                animation: isDragging ? undefined : "bob 2.3s ease-in-out infinite",
                filter: hintPulse > 0 && !solved && (b.id === "magenta" || b.id === "yellow") ? "drop-shadow(0 0 12px #FFD154)" : undefined,
              }}
            >
              <BottleSvg b={b} pouring={false} />
            </div>
          );
        })}
      </div>
      {/* shelf plank */}
      <svg viewBox="0 0 300 16" preserveAspectRatio="none" className="absolute" style={{ top: "34%", left: "8%", width: "84%" }} aria-hidden>
        <rect width="300" height="16" rx="8" fill="#A97142" stroke="#3B2E5A" strokeWidth="3" />
      </svg>

      {/* the big target flask */}
      <div className="absolute left-1/2 -translate-x-1/2" style={{ bottom: "9%", width: "42%" }}>
        <div ref={flaskRef} className="relative">
          <FlaskSvg fill={fill} level={level} swirl={swirl} />
          {pouring && (
            <div className="absolute" style={{ left: "30%", top: "-64%", width: "40%" }} aria-hidden>
              <BottleSvg b={BOTTLES.find((x) => x.id === pouring)!} pouring />
            </div>
          )}
        </div>
        {/* target label */}
        <div className="mt-1 text-center" aria-hidden>
          <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-[#3B2E5A]" style={{ border: "3px solid #3B2E5A" }}>
            {fa ? (done ? "قرمز خالص!" : "هدف: قرمز خالص") : done ? "pure red!" : "goal: pure red"}
          </span>
        </div>
      </div>

      {/* the little chemist */}
      <div className="absolute" style={{ right: "6%", bottom: "8%", width: "17%" }} aria-hidden>
        <svg viewBox="0 0 90 135" className="block w-full">
          {/* ground shadow */}
          <ellipse cx="45" cy="129" rx="24" ry="4.5" fill="#3B2E5A" opacity="0.14" />
          {/* legs + shoes */}
          <path d="M36 88 L36 120 M54 88 L54 120" stroke="#3B2E5A" strokeWidth="7.5" strokeLinecap="round" />
          <path d="M36 88 L36 118 M54 88 L54 118" stroke="#33205E" strokeWidth="4.4" strokeLinecap="round" />
          <ellipse cx="34.5" cy="123" rx="8" ry="4.6" fill="#1EC8CF" stroke="#3B2E5A" strokeWidth="3" />
          <ellipse cx="55.5" cy="123" rx="8" ry="4.6" fill="#1EC8CF" stroke="#3B2E5A" strokeWidth="3" />
          {/* lab coat with teal collar */}
          <rect x="27" y="46" width="36" height="44" rx="13" fill="#FAFAFA" stroke="#3B2E5A" strokeWidth="4" />
          <path d="M45 58 L45 88" stroke="#3B2E5A" strokeWidth="2.2" opacity="0.45" />
          <path d="M36 47 L45 57 L54 47 Q45 42 36 47 Z" fill="#1EC8CF" stroke="#3B2E5A" strokeWidth="2.6" strokeLinejoin="round" />
          <circle cx="39" cy="66" r="1.7" fill="#3B2E5A" opacity="0.6" />
          <circle cx="39" cy="76" r="1.7" fill="#3B2E5A" opacity="0.6" />
          {/* head */}
          <circle cx="45" cy="28" r="18" fill="#FFD9B3" stroke="#3B2E5A" strokeWidth="4.5" />
          {/* spiky hair */}
          <path d="M27 26 Q26 10 45 9 Q64 10 63 26 Q58 17 51 20 L48 12 L43 19 L36 13 L33 21 Q28 18 27 26 Z" fill="#2C2C2C" stroke="#3B2E5A" strokeWidth="2.8" strokeLinejoin="round" />
          {/* safety goggles */}
          <circle cx="34" cy="30" r="6.6" fill="#E7F4F2" opacity="0.85" stroke="#3B2E5A" strokeWidth="2.8" />
          <circle cx="56" cy="30" r="6.6" fill="#E7F4F2" opacity="0.85" stroke="#3B2E5A" strokeWidth="2.8" />
          <path d="M40.6 30 L49.4 30" stroke="#3B2E5A" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="34" cy="30" r="2.4" fill="#3B2E5A" />
          <circle cx="56" cy="30" r="2.4" fill="#3B2E5A" />
          <circle cx="35" cy="29.1" r="1" fill="#FAFAFA" />
          <circle cx="57" cy="29.1" r="1" fill="#FAFAFA" />
          {/* mouth + blush */}
          {done ? <path d="M37 42 Q45 50 53 42" fill="none" stroke="#3B2E5A" strokeWidth="2.8" strokeLinecap="round" /> : <path d="M39 43 Q45 39 51 43" fill="none" stroke="#3B2E5A" strokeWidth="2.6" strokeLinecap="round" />}
          <circle cx="29" cy="38" r="3" fill="#FFB3BE" opacity="0.8" />
          <circle cx="61" cy="38" r="3" fill="#FFB3BE" opacity="0.8" />
          {/* arms: one holding a mini flask */}
          <path d="M29 54 Q20 64 22 74" fill="none" stroke="#3B2E5A" strokeWidth="8" strokeLinecap="round" />
          <path d="M29 54 Q20 64 22 74" fill="none" stroke="#FAFAFA" strokeWidth="4.8" strokeLinecap="round" />
          <circle cx="22.5" cy="77" r="4.6" fill="#FFD9B3" stroke="#3B2E5A" strokeWidth="2.8" />
          <path d="M61 54 Q72 60 74 48" fill="none" stroke="#3B2E5A" strokeWidth="8" strokeLinecap="round" />
          <path d="M61 54 Q72 60 74 48" fill="none" stroke="#FAFAFA" strokeWidth="4.8" strokeLinecap="round" />
          <circle cx="74.5" cy="45" r="4.6" fill="#FFD9B3" stroke="#3B2E5A" strokeWidth="2.8" />
          <path d="M73 36 L73 40 L69 49 Q68 52 71 52 L78 52 Q81 52 80 49 L76 40 L76 36 Z" fill="#FAFAFA" stroke="#3B2E5A" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M70.6 47.5 L78.4 47.5 L79.6 50 Q79.8 51 78.6 51 L70.4 51 Q69.2 51 69.4 50 Z" fill="#E05AC8" />
          <rect x="71.6" y="33" width="6" height="4" rx="1.6" fill="#B23A9E" stroke="#3B2E5A" strokeWidth="1.8" />
        </svg>
      </div>

      {/* mix status chip */}
      {mix.length > 0 && !done && (
        <div className="absolute left-1/2 -translate-x-1/2" style={{ top: "4%" }} aria-hidden>
          <span className="rounded-full px-3 py-1 text-xs font-black text-white" style={{ background: fill ?? "#8A7A6B", border: "3px solid #3B2E5A", whiteSpace: "nowrap" }}>
            {fa ? "رنگ فعلی:" : "current color:"} {fa ? BOTTLES.find((b) => b.id === mix[mix.length - 1])?.fa : BOTTLES.find((b) => b.id === mix[mix.length - 1])?.en}
          </span>
        </div>
      )}

      {/* floor */}
      <svg viewBox="0 0 400 40" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 w-full" style={{ height: "6%" }} aria-hidden>
        <rect width="400" height="40" fill="#D9CFC4" />
        <path d="M0 4 h400" stroke="#3B2E5A" strokeWidth="3" opacity="0.35" />
      </svg>

      {/* celebration */}
      {done && (
        <>
          <div
            className="pointer-events-none absolute z-40 w-fit px-4 py-1.5"
            style={{ left: "50%", top: "10%", transform: "translateX(-50%)", background: RED, color: "#fff", border: "3px solid #3B2E5A", borderRadius: 999, animation: "pop-in .4s ease both", whiteSpace: "nowrap" }}
            role="status"
          >
            <span className="text-sm font-black">{fa ? "ارغوانی + زرد = قرمز خالص!" : "magenta + yellow = pure red!"}</span>
          </div>
          {[0, 1, 2, 3].map((i) => (
            <svg key={i} viewBox="0 0 16 16" className="pointer-events-none absolute z-40 w-[3.4%]" style={{ left: `${20 + i * 20}%`, top: "16%", animation: `confetti-fall 1.5s ${i * 0.15}s ease-in forwards` }} aria-hidden>
              <rect x="2" y="2" width="10" height="10" rx="3" fill={[RED, "#FFE066", "#E05AC8", "#FFD154"][i]} stroke="#3B2E5A" strokeWidth="1.6" />
            </svg>
          ))}
        </>
      )}
    </Scene>
  );
}
