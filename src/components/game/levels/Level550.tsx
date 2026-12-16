"use client";

import React, { useEffect, useRef, useState } from "react";
import type { LevelProps } from "@/lib/game/types";
import { Scene, sfx } from "./shared";
import { num } from "@/lib/game/utils";

/* ------------------------------------------------------------------ */
/* Level 550 — The Three Final Locks («سه قفل نهایی»). DOCX (550):      */
/* «آزمون نهایی مغز متفکر؛ سه قفل با سه الگوی متفاوت را باز کن —        */
/* اول الگوی عددی، سپس شکل هندسی و در پایان ترتیب منطقی.»               */
/* Mechanic: Triple-Stage Lock Chain (special). Final Trial.            */
/* SCENE (rebuilt): a stone vault room; the vault door on the right     */
/* carries three round lock dials that turn green one by one; the       */
/* active stage shows its mini puzzle on a parchment panel on the left: */
/*   1) numeric: 2,4,8,16,? → tap 32 (×2 pattern)                       */
/*   2) geometric: △ □ ⬠ ? → tap hexagon (sides 3→4→5→6)                */
/*   3) logical order: drag تخم→جوجه→مرغ into slots 1,2,3               */
/* WIN: all plates green → door slides open with light, banner +        */
/* confetti. hintPulse: the active stage panel.                         */
/* DIFFERS from all lock levels: three DIFFERENT sub-mechanics chained  */
/* in forced sequence (choice → choice → drag-order).                   */
/* ------------------------------------------------------------------ */

const pctX = (x: number) => (x / 900) * 96 + 2;
const pctY = (y: number) => (y / 460) * 82 + 2;
const CONFETTI_COLORS = ["#827717", "#FFD154", "#C9A227", "#AFA02C"];
const INK = "#3B2E5A";
const SNAP_R = 46;

type Kind = "egg" | "chick" | "hen";
type OTile = { id: number; kind: Kind; x: number; y: number; ox: number; oy: number; slot: number | null };

const SLOT_X = [230, 350, 470];
const TRAY_ORDER: Kind[] = ["hen", "egg", "chick"];
const TRAY_X = [210, 340, 470];
const RIGHT_ORDER: Kind[] = ["egg", "chick", "hen"];

export default function Level550({ lang, solved, onSolved, onMistake, onProgress, hintPulse }: LevelProps) {
  const fa = lang === "fa";
  const [stage, setStage] = useState<1 | 2 | 3 | 4>(() => (solved ? 4 : 1));
  const [doorOpen, setDoorOpen] = useState(() => solved);
  const [orderTiles, setOrderTiles] = useState<OTile[]>(() =>
    TRAY_ORDER.map((k, i) => {
      const slot = solved ? RIGHT_ORDER.indexOf(k) : null;
      const sx = slot !== null && slot >= 0 ? SLOT_X[slot] : TRAY_X[i];
      return { id: i, kind: k, x: solved && slot !== null && slot >= 0 ? sx : TRAY_X[i], y: solved && slot !== null && slot >= 0 ? 165 : 320, ox: TRAY_X[i], oy: 320, slot: solved && slot !== null && slot >= 0 ? slot : null };
    })
  );
  const [slots, setSlots] = useState<Array<number | null>>(() => (solved ? [0, 1, 2] : [null, null, null]));
  const [celebrate, setCelebrate] = useState(() => solved);
  const [toast, setToast] = useState<{ fa: string; en: string } | null>(null);
  const activeRef = useRef<number | null>(null);
  const sceneRef = useRef<HTMLDivElement | null>(null);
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

  function solveStage() {
    const done = stage;
    sfx.pop();
    if (done === 1) {
      onProgress(0.33);
      setStage(2);
    } else if (done === 2) {
      onProgress(0.66);
      setStage(3);
    } else {
      onProgress(0.8);
      setStage(4);
      setDoorOpen(true);
      timers.current.push(window.setTimeout(() => win(), 1000));
    }
  }

  function tapAnswer(correct: boolean, msg?: { fa: string; en: string }) {
    if (solved || celebrate) return;
    if (correct) solveStage();
    else wrong(msg!);
  }

  /* stage-3 drag */
  /* the art field is the 96%-wide / 82%-tall inset rect: correct both axes */
  function toSvg(clientX: number, clientY: number) {
    const r = sceneRef.current?.getBoundingClientRect();
    if (!r) return { x: 0, y: 0 };
    return { x: ((clientX - r.left) / r.width) * 900, y: ((clientY - r.top) / r.height) * 460 * (96 / 82) };
  }

  function tileDown(i: number, e: React.PointerEvent) {
    if (solved || celebrate || stage !== 3 || orderTiles[i].slot !== null) return;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    const p = toSvg(e.clientX, e.clientY);
    activeRef.current = i;
    setOrderTiles((ts) => ts.map((t, j) => (j === i ? { ...t, x: p.x, y: p.y } : t)));
    sfx.tick();
  }

  function tileMove(e: React.PointerEvent) {
    if (activeRef.current === null) return;
    const p = toSvg(e.clientX, e.clientY);
    setOrderTiles((ts) => ts.map((t, j) => (j === activeRef.current ? { ...t, x: Math.max(30, Math.min(870, p.x)), y: Math.max(40, Math.min(436, p.y)) } : t)));
  }

  function tileUp() {
    const i = activeRef.current;
    if (i === null) return;
    activeRef.current = null;
    const t = orderTiles[i];
    let best = -1;
    let bd = SNAP_R;
    SLOT_X.forEach((sx, si) => {
      if (slots[si] !== null) return;
      const d = Math.hypot(sx - t.x, 165 - t.y);
      if (d < bd) {
        bd = d;
        best = si;
      }
    });
    if (best < 0) {
      setOrderTiles((ts) => ts.map((tt, j) => (j === i ? { ...tt, x: tt.ox, y: tt.oy } : tt)));
      return;
    }
    const nextTiles = orderTiles.map((tt, j) => (j === i ? { ...tt, x: SLOT_X[best], y: 165, slot: best } : tt));
    const nextSlots = slots.map((s, si) => (si === best ? i : s));
    setOrderTiles(nextTiles);
    setSlots(nextSlots);
    sfx.pop();
    if (nextSlots.every((s) => s !== null)) {
      const placedOrder = nextSlots.map((s) => orderTiles[s as number].kind);
      if (placedOrder.every((k, ki) => k === RIGHT_ORDER[ki])) {
        timers.current.push(window.setTimeout(() => solveStage(), 500));
      } else {
        timers.current.push(
          window.setTimeout(() => {
            wrong({
              fa: "",
              en: "Follow nature's order: egg first, chick next, hen last!",
            });
            setSlots([null, null, null]);
            setOrderTiles((ts) => ts.map((t) => ({ ...t, x: t.ox, y: t.oy, slot: null })));
          }, 550)
        );
      }
    }
  }

  const frozen = solved || celebrate;
  const hl = hintPulse > 0 && !frozen;
  const stageName = [
    { fa: "قفل ۱: الگوی عددی", en: "Lock 1: number pattern" },
    { fa: "قفل ۲: الگوی هندسی", en: "Lock 2: shape pattern" },
    { fa: "قفل ۳: ترتیب منطقی", en: "Lock 3: logical order" },
  ];

  return (
    <Scene bg="#F4F1DC">
      <style>{`
        @keyframes l550-hint { 0%,100% { box-shadow: 0 0 3px rgba(59,46,90,.4); } 50% { box-shadow: 0 0 18px #FFD154; } }
        @keyframes l550-shine { 0%,100% { opacity: .1; } 50% { opacity: .85; } }
      `}</style>

      <div className="absolute" style={{ left: "2%", right: "2%", top: "2%", bottom: "2%" }} ref={sceneRef}>
        <svg viewBox="0 0 900 460" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
          <rect x="6" y="6" width="888" height="448" rx="30" fill="#FBF8EA" stroke={INK} strokeWidth="7" />
          {/* stone wall blocks */}
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3, 4, 5].map((c) => (
              <rect key={`sb${r}-${c}`} x={14 + c * 148 + (r % 2) * 74} y={20 + r * 34} width="140" height="30" rx="6" fill="#EFE8D8" opacity="0.7" />
            ))
          )}
          {/* wooden floor */}
          <rect x="10" y="418" width="880" height="36" fill="#D9C6A4" />
          <line x1="10" y1="418" x2="890" y2="418" stroke="#B99F72" strokeWidth="4" />
          {/* vault door frame */}
          <rect x="630" y="80" width="180" height="340" rx="22" fill="#E7E2C8" stroke={INK} strokeWidth="6" />
          {/* light beam when open */}
          {doorOpen && <polygon points="700,100 740,100 820,430 620,430" fill="#FFD154" opacity="0.8" style={{ animation: "l550-shine 1.4s ease-in-out infinite" }} />}
          {/* door plate with three lock dials */}
          <g style={{ transform: doorOpen ? "translateX(46px)" : "translateX(0)", opacity: doorOpen ? 0.25 : 1, transition: "transform .9s ease, opacity .9s ease", transformBox: "view-box" }}>
            <rect x="646" y="96" width="148" height="308" rx="16" fill="#C9A227" stroke={INK} strokeWidth="5" />
            <rect x="658" y="108" width="124" height="284" rx="12" fill="none" stroke="#827717" strokeWidth="3" opacity="0.6" />
            {[140, 230, 320].map((y, i) => {
              const solvedNow = stage > i + 1 || solved;
              return (
                <g key={`lp${i}`}>
                  <circle cx="720" cy={y} r="23" fill={solvedNow ? "#7CB56B" : "#827717"} stroke="#5d4700" strokeWidth="4" />
                  {solvedNow ? (
                    <path d={`M ${710} ${y} l 7 8 14 -15`} fill="none" stroke="#FFF7DE" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                  ) : (
                    <>
                      <circle cx="720" cy={y} r="8" fill="#5d4700" />
                      <path d={`M 702 ${y - 10} a 20 20 0 0 1 36 0`} fill="none" stroke="#FFF7DE" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
                    </>
                  )}
                </g>
              );
            })}
          </g>
          {/* stage panel — parchment on gold frame */}
          <rect x="90" y="80" width="512" height="342" rx="22" fill="#C9A227" stroke={INK} strokeWidth="5" />
          <rect x="100" y="90" width="492" height="322" rx="16" fill="#FFFDF5" stroke="#C9A227" strokeWidth="4" />
          {/* stage 1 sequence numbers */}
          {stage === 1 && (
            <g>
              {["2", "4", "8", "16"].map((v, i) => (
                <g key={`n${i}`}>
                  <rect x={150 + i * 92} y="130" width="66" height="44" rx="12" fill="#E7E2C8" stroke={INK} strokeWidth="3.5" />
                  <text x={183 + i * 92} y="158" fontSize="17" fontWeight="900" fill={INK} textAnchor="middle">{v}</text>
                </g>
              ))}
              <rect x="518" y="130" width="52" height="44" rx="12" fill="#FFFDF5" stroke="#C9A227" strokeWidth="3.5" strokeDasharray="6 5" />
              <text x="544" y="158" fontSize="17" fontWeight="900" fill="#C9A227" textAnchor="middle">؟</text>
            </g>
          )}
          {/* stage 2 sequence shapes */}
          {stage === 2 && (
            <g stroke={INK} strokeWidth="3.5" strokeLinejoin="round">
              <polygon points="196,174 166,174 181,146" fill="none" />
              <rect x="256" y="146" width="28" height="28" fill="none" />
              <polygon points="350,146 366,158 360,176 340,176 334,158" fill="none" />
              <rect x="430" y="146" width="44" height="30" rx="8" fill="#FFFDF5" stroke="#C9A227" strokeDasharray="6 5" />
              <text x="452" y="167" fontSize="15" fontWeight="900" fill="#C9A227" stroke="none" textAnchor="middle">؟</text>
            </g>
          )}
          {/* stage 3 slots */}
          {stage === 3 &&
            SLOT_X.map((sx, i) => {
              const t = slots[i] !== null ? orderTiles[slots[i] as number] : null;
              return (
                <g key={`sl${i}`}>
                  <rect x={sx - 34} y={131} width="68" height="68" rx="16" fill={t ? "transparent" : "#F7F4E4"} stroke={t ? "transparent" : "#C9A227"} strokeWidth="3.5" strokeDasharray={t ? undefined : "7 6"} />
                  <circle cx={sx - 24} cy={139} r="11" fill="#827717" />
                  <text x={sx - 24} y={144} fontSize="11" fontWeight="900" fill="#FFF7DE" textAnchor="middle">{num(i + 1, fa ? "fa" : "en")}</text>
                </g>
              );
            })}
        </svg>

        {/* stage-3 draggable order tiles */}
        {stage === 3 &&
          orderTiles.map((t, i) => {
            const label = t.kind === "egg" ? { fa: "تخم", en: "egg" } : t.kind === "chick" ? { fa: "جوجه", en: "chick" } : { fa: "مرغ", en: "hen" };
            return (
              <button
                key={`ot${i}`}
                type="button"
                onPointerDown={(e) => tileDown(i, e)}
                onPointerMove={tileMove}
                onPointerUp={tileUp}
                onPointerCancel={tileUp}
                disabled={frozen || stage !== 3 || t.slot !== null}
                aria-label={fa ? label.fa : label.en}
                className="absolute block rounded-xl border-0 bg-transparent p-0"
                style={{
                  left: `${pctX(t.x)}%`,
                  top: `${pctY(t.y)}%`,
                  width: 40,
                  height: 48,
                  transform: "translate(-50%, -50%)",
                  zIndex: activeRef.current === i ? 30 : 22,
                  cursor: t.slot !== null || frozen || stage !== 3 ? "default" : "grab",
                  touchAction: "none",
                }}
              >
                <span className="block">
                  <svg viewBox="0 0 62 62" className="mx-auto h-[36px] w-[36px]" aria-hidden>
                    {t.kind === "egg" && (
                      <g>
                        <ellipse cx="31" cy="30" rx="17" ry="22" fill="#FFFDF5" stroke={INK} strokeWidth="3.5" />
                        <path d="M 22 20 q 9 -6 18 0" fill="none" stroke="#D9CFA6" strokeWidth="2.5" strokeLinecap="round" />
                        <circle cx="26" cy="28" r="1.8" fill="#D9CFA6" />
                        <circle cx="35" cy="36" r="1.8" fill="#D9CFA6" />
                      </g>
                    )}
                    {t.kind === "chick" && (
                      <g>
                        <circle cx="31" cy="32" r="19" fill="#FFD154" stroke={INK} strokeWidth="3.5" />
                        <path d="M 46 30 l 10 3 -10 3 Z" fill="#E0704A" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
                        <circle cx="26" cy="27" r="2.5" fill={INK} />
                        <circle cx="35" cy="27" r="2.5" fill={INK} />
                        <path d="M 28 36 q 3 3 6 0" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
                        <path d="M 12 22 q -4 -6 2 -8" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
                      </g>
                    )}
                    {t.kind === "hen" && (
                      <g>
                        <ellipse cx="31" cy="36" rx="19" ry="15" fill="#B0714C" stroke={INK} strokeWidth="3.5" />
                        <circle cx="18" cy="24" r="10" fill="#B0714C" stroke={INK} strokeWidth="3.5" />
                        <path d="M 13 12 q 3 -6 6 0 q 3 -6 6 0 q 2 -5 5 1" fill="#D8544A" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
                        <circle cx="15" cy="23" r="2" fill={INK} />
                        <path d="M 8 24 l -5 2 5 2 Z" fill="#E0A62B" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
                        <path d="M 26 50 v 5 M 36 50 v 5" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
                      </g>
                    )}
                  </svg>
                  <span className="mt-0 block text-center text-[7px] font-black" style={{ color: "#5a5233" }} dir={fa ? "rtl" : "ltr"}>
                    {fa ? label.fa : label.en}
                  </span>
                </span>
              </button>
            );
          })}
      </div>

      {/* stage chip */}
      {stage <= 3 && (
        <div className="pointer-events-none absolute" style={{ left: 0, right: 0, top: `${pctY(64)}%`, margin: "0 auto", width: "fit-content", zIndex: 16, whiteSpace: "nowrap" }} role="status">
          <span className="block rounded-full px-3 py-1 text-[11px] font-black" style={{ background: "#FFF3CD", border: "2.5px solid #C9A227", color: "#6d5c00" }} dir={fa ? "rtl" : "ltr"}>
            {fa ? stageName[stage - 1].fa : stageName[stage - 1].en}
          </span>
        </div>
      )}

      {/* stage 1 + 2 answer chips */}
      {(stage === 1 || stage === 2) && (
        <div className="absolute flex w-full justify-center gap-3" style={{ top: `${pctY(255)}%`, zIndex: 22 }}>
          {(stage === 1
            ? [
                { v: num(20, lang), ok: false },
                { v: num(32, lang), ok: true },
                { v: num(24, lang), ok: false },
              ]
            : [
                { v: "⬡", ok: true },
                { v: "○", ok: false },
                { v: "△", ok: false },
              ]
          ).map((chip, i) => (
            <button
              key={`ac${i}`}
              type="button"
              onClick={() =>
                tapAnswer(
                  chip.ok,
                  stage === 1
                    ? { fa: "", en: "" } /* rule-revealing message removed by request */
                    : { fa: "", en: "" } /* rule-revealing message removed by request */
                )
              }
              disabled={frozen}
              aria-label={String(chip.v)}
              className="block rounded-2xl border-0 p-0 transition-transform active:scale-105"
              style={{
                width: 62,
                height: 34,
                background: chip.ok ? "radial-gradient(circle at 34% 30%, #FFE792, #E0A62B 78%)" : "#E7E2C8",
                border: `2.5px solid ${INK}`,
                boxShadow: "0 2px 0 #a97f1c",
                cursor: frozen ? "default" : "pointer",
              }}
            >
              <span className="block text-center text-[13px] font-black leading-[28px]" style={{ color: "#5d4700" }} dir="ltr">
                {chip.v}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* drop-capture overlay for stage 3 dragging */}
      {stage === 3 && activeRef.current !== null && <div className="absolute inset-0 z-30" style={{ touchAction: "none" }} onPointerMove={tileMove} onPointerUp={tileUp} onPointerCancel={tileUp} />}

      {/* panel hint glow for active stage */}
      <div className="pointer-events-none absolute rounded-[24px]" style={{ left: `${pctX(96)}%`, top: `${pctY(86)}%`, width: 500, height: 330, transform: "translate(0,0)", boxShadow: hl ? "0 0 0 4px rgba(255,209,84,.9), 0 0 24px #FFD154" : "none", transition: "box-shadow .3s", zIndex: 12 }} aria-hidden />

      {/* toast bubble */}
      {toast && toast.fa && (
        <div className="pointer-events-none absolute z-40 px-4 py-1.5" style={{ left: 0, right: 0, top: "60%", margin: "0 auto", width: "fit-content", background: "#FFF8E1", border: "3px solid #E57373", borderRadius: 999, animation: "pop-in .35s ease both", whiteSpace: "nowrap" }} role="status">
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
              {fa ? "مغز متفکر تایید شد!" : "Mastermind verified!"}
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
