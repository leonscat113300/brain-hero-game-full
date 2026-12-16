"use client";

import React, { useEffect, useRef, useState } from "react";
import type { LevelProps } from "@/lib/game/types";
import { Scene, sfx, useDragMove, overElement } from "./shared";

/* ------------------------------------------------------------------ */
/* Level 506 — The Mislabeled Boxes («جعبه‌های برچسب‌خورده»). World 53:  */
/* a storage room with three wooden crates whose printed labels are ALL */
/* wrong: box0 «سیب», box1 «پرتقال», box2 «ترکیبی». True contents:      */
/* box0 = oranges, box1 = mixed (one apple + one orange), box2 =        */
/* apples. PHASE 1 (peek): tapping a handle opens the lid and exactly   */
/* one fruit pops out (box0→orange, box1→apple, box2→apple); the one    */
/* allowed peek is consumed and other handles gray out (a gentle toast, */
/* never a mistake). PHASE 2 (relabel): three draggable label chips in  */
/* a tray (copy-labels, tray always shows all three) are dropped onto   */
/* crate plates to overwrite their text. When all three plates carry a  */
/* placed chip the mapping is evaluated: correct [پرتقال، ترکیبی، سیب]  */
/* → green glow, dancing fruits, sfx.cheer → winSequence 700ms later;   */
/* wrong → crates shake + mistake.                                      */
/* Mechanic: One-Peek Label Deduction (special).                        */
/* SCENE (rebuilt): cozy pantry — plank wall, shelves with jars, wooden */
/* floor; three rounded crates on a long bench (250/450/650, 245) w20%; */
/* cream label plates under each crate; kraft tag chips in a routed     */
/* wooden tray (320/450/580, 394); peek clipboard chip top-left. Ink:   */
/* #3B2E5A thick round outlines, flat pastel fills, fruity faces.       */
/* hintPulse: 1→glow the three handles; 2→strong glow box2's handle     */
/* (the «ترکیبی» one); 3→glow the chips + the plates.                   */
/* ------------------------------------------------------------------ */

const pctX = (x: number) => (x / 900) * 96 + 2;
const pctY = (y: number) => (y / 460) * 82 + 2;
const CONFETTI_COLORS = ["#FFD154", "#F48FB1", "#CE93D8", "#7CB56B", "#90CAF9"];
const INK = "#3B2E5A";

const CRATES: { x: number; y: number }[] = [
  { x: 250, y: 245 },
  { x: 450, y: 245 },
  { x: 650, y: 245 },
];
const CHIPS: { x: number; y: number }[] = [
  { x: 320, y: 394 },
  { x: 450, y: 394 },
  { x: 580, y: 394 },
];
const PRINTED = [0, 1, 2]; /* the printed (wrong) labels: سیب، پرتقال، ترکیبی */
const CORRECT = [1, 2, 0]; /* true mapping: box0=پرتقال, box1=ترکیبی, box2=سیب */
const CHIP_FA = ["سیب", "پرتقال", "ترکیبی"];
const CHIP_EN = ["Apples", "Oranges", "Mixed"];
/* fruits resting inside each crate (o = orange, a = apple) */
const INSIDE: string[][] = [
  ["o", "o", "o"],
  ["a", "o"],
  ["a", "a", "a"],
];
const PEEK_FRUIT = ["o", "a", "a"]; /* the single fruit that pops up per box */

function FruitArt({ kind }: { kind: string }) {
  return (
    <svg viewBox="0 0 60 60" className="block h-full w-full" aria-hidden>
      {kind === "o" ? (
        <>
          <circle cx="30" cy="34" r="20" fill="#FFB84D" stroke={INK} strokeWidth="4" />
          <path d="M 30 14 Q 32 8 38 6" stroke="#4E7D64" strokeWidth="4" fill="none" strokeLinecap="round" />
          <ellipse cx="40" cy="12" rx="7" ry="4" fill="#7CB56B" stroke={INK} strokeWidth="2.5" transform="rotate(-28 40 12)" />
          <circle cx="24" cy="27" r="4.5" fill="rgba(255,255,255,.55)" />
          <circle cx="25" cy="36" r="1.8" fill={INK} />
          <circle cx="35" cy="36" r="1.8" fill={INK} />
          <path d="M 27 41 Q 30 44 33 41" stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="30" cy="34" r="20" fill="#F48B8B" stroke={INK} strokeWidth="4" />
          <path d="M 30 14 Q 30 8 30 4" stroke="#5C4636" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="39" cy="11" rx="7" ry="4" fill="#7CB56B" stroke={INK} strokeWidth="2.5" transform="rotate(-28 39 11)" />
          <circle cx="24" cy="27" r="4.5" fill="rgba(255,255,255,.55)" />
          <circle cx="25" cy="36" r="1.8" fill={INK} />
          <circle cx="35" cy="36" r="1.8" fill={INK} />
          <path d="M 27 41 Q 30 44 33 41" stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

export default function Level506({ lang, solved, onSolved, onMistake, onProgress, hintPulse }: LevelProps) {
  const fa = lang === "fa";
  const num = (n: number | string) => (fa ? String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]) : String(n));
  const [assigned, setAssigned] = useState<(number | null)[]>(() => (solved ? [1, 2, 0] : [null, null, null]));
  const [peekUsed, setPeekUsed] = useState(() => solved);
  const [lidOpen, setLidOpen] = useState<number | null>(null);
  const [greenGlow, setGreenGlow] = useState(() => solved);
  const [dance, setDance] = useState(false);
  const [shakeT, setShakeT] = useState(0);
  const [celebrate, setCelebrate] = useState(() => solved);
  const [toast, setToast] = useState<{ fa: string; en: string } | null>(null);
  const winRef = useRef(false);
  const lastWrongRef = useRef(0);
  const timers = useRef<number[]>([]);
  const plateRefs = useRef<(HTMLDivElement | null)[]>([]);
  const chipRefs = useRef<(HTMLDivElement | null)[]>([]);
  const frozen = solved || celebrate;
  const busy = frozen || greenGlow || dance;

  useEffect(() => {
    return () => {
      timers.current.forEach((id) => {
        window.clearTimeout(id);
        window.cancelAnimationFrame(id);
      });
      timers.current = [];
    };
  }, []);

  function wrong(msg: { fa: string; en: string }) {
    const now = Date.now();
    if (now - lastWrongRef.current < 600) return;
    lastWrongRef.current = now;
    sfx.fail();
    setToast(msg);
    timers.current.push(window.setTimeout(() => setToast(null), 2000));
    onMistake(msg);
  }

  /* gentle toast WITHOUT a mistake (used for the already-used handle) */
  function gentleToast(msg: { fa: string; en: string }) {
    setToast(msg);
    timers.current.push(window.setTimeout(() => setToast(null), 2000));
  }

  function winSequence() {
    if (winRef.current) return;
    winRef.current = true;
    onProgress(1);
    sfx.unlock();
    sfx.sparkle();
    setCelebrate(true);
    timers.current.push(window.setTimeout(() => sfx.chime(), 600));
    timers.current.push(window.setTimeout(() => sfx.fanfare(), 1150));
    timers.current.push(window.setTimeout(() => onSolved(), 1700));
  }

  /* PHASE 1: use the single peek on a crate handle */
  function tapHandle(b: number) {
    if (winRef.current || busy) return;
    if (peekUsed) {
      sfx.click();
      gentleToast({ fa: "دیگر اجازه نداری!", en: "You already used your one peek!" });
      return;
    }
    setPeekUsed(true);
    setLidOpen(b);
    sfx.pop();
    onProgress(0.4);
  }

  /* PHASE 2: evaluate a fully labeled set of plates */
  function evaluate(nl: (number | null)[]) {
    if (nl[0] === CORRECT[0] && nl[1] === CORRECT[1] && nl[2] === CORRECT[2]) {
      setGreenGlow(true);
      setDance(true);
      sfx.cheer();
      timers.current.push(window.setTimeout(() => winSequence(), 700));
    } else {
      setShakeT((t) => t + 1);
      wrong({ fa: "هنوز درست نیست!", en: "Not right yet!" }); /* directive clause removed by request */
    }
  }

  /* drop a copy-label chip onto the NEAREST crate plate under it */
  function handleDrop(ci: number, d: { everMoved: boolean }) {
    if (winRef.current || busy) return;
    if (!d.everMoved) return;
    let best = -1;
    let bestD = Infinity;
    for (let b = 0; b < 3; b++) {
      if (!overElement(chipRefs.current[ci], plateRefs.current[b], 24)) continue;
      const cr = chipRefs.current[ci]?.getBoundingClientRect();
      const pr = plateRefs.current[b]?.getBoundingClientRect();
      if (!cr || !pr) continue;
      const dist = Math.hypot(cr.left + cr.width / 2 - (pr.left + pr.width / 2), cr.top + cr.height / 2 - (pr.top + pr.height / 2));
      if (dist < bestD) {
        bestD = dist;
        best = b;
      }
    }
    if (best < 0) return; /* dropped elsewhere → chip simply eases back to the tray */
    const nl = [...assigned];
    nl[best] = ci;
    setAssigned(nl);
    sfx.click();
    if (nl.every((x) => x !== null)) evaluate(nl);
  }

  const drag0 = useDragMove((d, api) => {
    api.reset();
    handleDrop(0, d);
  });
  const drag1 = useDragMove((d, api) => {
    api.reset();
    handleDrop(1, d);
  });
  const drag2 = useDragMove((d, api) => {
    api.reset();
    handleDrop(2, d);
  });
  const drags = [drag0, drag1, drag2];

  function handleHintAnim(b: number): string | undefined {
    if (busy) return undefined;
    if (hintPulse === 1) return `l506-hint 1.1s ease-in-out ${hintPulse}`;
    if (hintPulse >= 2 && b === 2) return "l506-hintstrong 1.1s ease-in-out infinite";
    return undefined;
  }

  function trayHintAnim(): string | undefined {
    if (busy) return undefined;
    if (hintPulse >= 3) return `l506-hint 1.1s ease-in-out ${hintPulse}`;
    return undefined;
  }

  return (
    <Scene bg="#F7EFDF">
      <style>{`
        @keyframes l506-hint { 0%,100% { filter: drop-shadow(0 0 3px rgba(59,46,90,.4)); } 50% { filter: drop-shadow(0 0 12px #FFD154); } }
        @keyframes l506-hintstrong { 0%,100% { filter: drop-shadow(0 0 5px rgba(59,46,90,.6)); } 50% { filter: drop-shadow(0 0 20px #FFD154); } }
        @keyframes l506-shake { 0%,100% { transform: translateX(0); } 25% { transform: translateX(-7px) rotate(-2deg); } 75% { transform: translateX(7px) rotate(2deg); } }
        @keyframes l506-pop { 0% { transform: translate(-50%, 60px) scale(.3); opacity: 0; } 70% { transform: translate(-50%, -6px) scale(1.1); opacity: 1; } 100% { transform: translate(-50%, 0) scale(1); opacity: 1; } }
        @keyframes l506-dance { 0%,100% { transform: translateY(0) rotate(-7deg); } 50% { transform: translateY(-16px) rotate(7deg); } }
      `}</style>

      {/* pantry scenery: plank wall, wainscot, shelf with jars, wooden floor, bench */}
      <div className="absolute" style={{ left: "2%", right: "2%", top: "2%", bottom: "2%" }}>
        <svg viewBox="0 0 900 460" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
          <rect x="6" y="6" width="888" height="448" rx="30" fill="#F7EFDF" stroke={INK} strokeWidth="7" />
          {/* vertical wall planks */}
          {[70, 160, 250, 340, 560, 650, 740, 830].map((px) => (
            <line key={`pl${px}`} x1={px} y1="14" x2={px} y2="330" stroke="#EADCC4" strokeWidth="3" opacity="0.55" />
          ))}
          {/* wainscot rail */}
          <rect x="10" y="322" width="880" height="12" rx="6" fill="#D9C6A4" stroke={INK} strokeWidth="3" />
          {/* wooden floor */}
          <path d="M 10 334 L 890 334 L 890 424 Q 890 450 864 450 L 36 450 Q 10 450 10 424 Z" fill="#E3D3B4" />
          {[120, 300, 480, 660, 820].map((px) => (
            <line key={`fl${px}`} x1={px} y1="340" x2={px - 26} y2="446" stroke="#D3BF9C" strokeWidth="4" />
          ))}
          {/* wall shelves with cute jars */}
          <rect x="66" y="128" width="232" height="12" rx="6" fill="#C9A96E" stroke={INK} strokeWidth="3.5" />
          <rect x="76" y="146" width="9" height="180" fill="#A8834F" stroke={INK} strokeWidth="2.5" />
          <rect x="279" y="146" width="9" height="180" fill="#A8834F" stroke={INK} strokeWidth="2.5" />
          <rect x="90" y="94" width="30" height="34" rx="9" fill="#AED6F2" stroke={INK} strokeWidth="3.5" />
          <rect x="97" y="88" width="16" height="9" rx="4" fill="#8C5A2B" stroke={INK} strokeWidth="2.5" />
          <rect x="146" y="100" width="28" height="28" rx="8" fill="#D9B3F0" stroke={INK} strokeWidth="3.5" />
          <rect x="153" y="94" width="14" height="9" rx="4" fill="#8C5A2B" stroke={INK} strokeWidth="2.5" />
          <rect x="200" y="94" width="32" height="34" rx="9" fill="#FFDF8E" stroke={INK} strokeWidth="3.5" />
          <rect x="208" y="88" width="16" height="9" rx="4" fill="#8C5A2B" stroke={INK} strokeWidth="2.5" />
          <rect x="602" y="128" width="232" height="12" rx="6" fill="#C9A96E" stroke={INK} strokeWidth="3.5" />
          <rect x="612" y="146" width="9" height="180" fill="#A8834F" stroke={INK} strokeWidth="2.5" />
          <rect x="815" y="146" width="9" height="180" fill="#A8834F" stroke={INK} strokeWidth="2.5" />
          <rect x="628" y="98" width="28" height="30" rx="8" fill="#F7B2B2" stroke={INK} strokeWidth="3.5" />
          <rect x="635" y="92" width="14" height="9" rx="4" fill="#8C5A2B" stroke={INK} strokeWidth="2.5" />
          <circle cx="700" cy="112" r="16" fill="#B5E3B0" stroke={INK} strokeWidth="3.5" />
          <rect x="694" y="98" width="12" height="9" rx="4" fill="#8C5A2B" stroke={INK} strokeWidth="2.5" />
          <rect x="744" y="96" width="30" height="32" rx="8" fill="#FFD154" stroke={INK} strokeWidth="3.5" />
          <rect x="752" y="90" width="14" height="9" rx="4" fill="#8C5A2B" stroke={INK} strokeWidth="2.5" />
          {/* long bench the crates sit on */}
          <rect x="96" y="318" width="708" height="16" rx="8" fill="#B98A55" stroke={INK} strokeWidth="4" />
          <rect x="130" y="334" width="16" height="34" rx="6" fill="#8C5A2B" stroke={INK} strokeWidth="3" />
          <rect x="754" y="334" width="16" height="34" rx="6" fill="#8C5A2B" stroke={INK} strokeWidth="3" />
          {/* routed wooden chip tray */}
          <rect x="176" y="366" width="548" height="76" rx="22" fill="#E2CFA9" stroke={INK} strokeWidth="5" />
          <rect x="192" y="380" width="516" height="48" rx="14" fill="#EFE0C2" stroke="#C9B287" strokeWidth="3" />
          <text x="450" y="374" textAnchor="middle" fontSize="13" fontWeight={900} fill="#8A7550">
            {fa ? "سینی برچسب‌ها" : "label tray"}
          </text>
        </svg>
      </div>

      {/* peek counter clipboard chip */}
      <div className="absolute" style={{ left: "4%", top: "5%", zIndex: 22, background: "#FFFDF4", border: `3px solid ${INK}`, borderRadius: 999, padding: "4px 14px", boxShadow: "0 2px 6px rgba(59,46,90,.25)" }} role="status">
        <span className="text-xs font-black text-[#3B2E5A]" dir={fa ? "rtl" : "ltr"}>
          {fa ? `اجازهٔ باز کردن: ${num(peekUsed ? 0 : 1)} بار` : `Peeks left: ${peekUsed ? 0 : 1}`}
        </span>
      </div>

      {/* the three crates with lids, handles and popped fruit */}
      {CRATES.map((p, b) => {
        const open = lidOpen === b;
        return (
          <div
            key={`cr${b}`}
            style={{
              position: "absolute",
              left: `${pctX(p.x)}%`,
              top: `${pctY(p.y)}%`,
              width: "20%",
              minWidth: 150,
              aspectRatio: "180 / 170",
              transform: "translate(-50%, -50%)",
              zIndex: 16,
              filter: greenGlow ? "drop-shadow(0 0 14px rgba(102,187,106,.8))" : "drop-shadow(0 4px 6px rgba(59,46,90,.18))",
              transition: "filter .4s ease",
            }}
          >
            {/* crate body (shakes as one on a wrong evaluation) */}
            <div className="absolute inset-0" key={`cb${shakeT}`} style={{ animation: shakeT > 0 ? "l506-shake .5s ease" : undefined }}>
              <svg viewBox="0 0 180 170" className="block h-full w-full" aria-hidden>
                {/* crate box */}
                <path d="M 20 58 Q 20 52 26 52 L 154 52 Q 160 52 160 58 L 160 150 Q 160 158 152 158 L 28 158 Q 20 158 20 150 Z" fill="#D9A55E" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
                {/* corner brackets */}
                <path d="M 20 58 L 36 72 M 160 58 L 144 72 M 20 150 L 34 140 M 160 150 L 146 140" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
                {/* horizontal planks */}
                <path d="M 24 90 L 156 90 M 24 122 L 156 122" stroke="#B9873F" strokeWidth="4" strokeLinecap="round" />
                {/* nail dots */}
                <circle cx="34" cy="64" r="2.4" fill={INK} />
                <circle cx="146" cy="64" r="2.4" fill={INK} />
                <circle cx="34" cy="146" r="2.4" fill={INK} />
                <circle cx="146" cy="146" r="2.4" fill={INK} />
                {/* open lid shadows fruits peeking inside */}
                {open &&
                  INSIDE[b].map((kind, fi) => (
                    <circle key={`if${fi}`} cx={48 + fi * 32} cy="56" r="11" fill={kind === "o" ? "#FFB84D" : "#F48B8B"} stroke={INK} strokeWidth="3" />
                  ))}
              </svg>
            </div>
            {/* lid (rotates open around its left end) */}
            <div
              aria-hidden
              style={{
                position: "absolute",
                left: "1%",
                top: "13%",
                width: "98%",
                height: "19%",
                transformOrigin: "6% 50%",
                transform: open ? "rotate(-76deg)" : "rotate(0deg)",
                transition: "transform .5s ease",
                zIndex: 2,
              }}
            >
              <svg viewBox="0 0 160 32" className="block h-full w-full">
                <rect x="2" y="4" width="156" height="24" rx="11" fill="#C98F4B" stroke={INK} strokeWidth="4.5" />
                <line x1="16" y1="16" x2="60" y2="16" stroke="#A9713B" strokeWidth="3" strokeLinecap="round" />
                <line x1="72" y1="16" x2="116" y2="16" stroke="#A9713B" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </div>
            {/* tappable handle knob */}
            <div
              role="button"
              aria-label={fa ? `دستهٔ جعبهٔ ${num(b + 1)}` : `box ${b + 1} handle`}
              onClick={() => tapHandle(b)}
              style={{
                position: "absolute",
                left: "50%",
                top: "7%",
                width: "24%",
                aspectRatio: "1 / 1",
                transform: "translate(-50%, -50%)",
                borderRadius: 999,
                background: "#8C5A2B",
                border: `3.5px solid ${INK}`,
                zIndex: 3,
                cursor: busy || peekUsed ? "default" : "pointer",
                opacity: peekUsed ? 0.45 : 1,
                transition: "opacity .3s ease",
                animation: handleHintAnim(b),
              }}
            />
            {/* the one fruit that pops out on peek */}
            {open && (
              <div className="pointer-events-none absolute" style={{ left: "50%", top: "-30%", width: "42%", aspectRatio: "1 / 1", zIndex: 4, animation: "l506-pop .55s ease both" }}>
                <FruitArt kind={PEEK_FRUIT[b]} />
              </div>
            )}
          </div>
        );
      })}

      {/* label plates (drop targets) */}
      {CRATES.map((p, b) => {
        const labelIdx = assigned[b] ?? PRINTED[b];
        return (
          <div
            key={`pl${b}`}
            ref={(el) => {
              plateRefs.current[b] = el;
            }}
            aria-label={fa ? `برچسب جعبهٔ ${num(b + 1)}` : `box ${b + 1} label plate`}
            style={{
              position: "absolute",
              left: `${pctX(p.x)}%`,
              top: `${pctY(p.y + 107)}%`,
              width: "18%",
              minWidth: 132,
              aspectRatio: "180 / 54",
              transform: "translate(-50%, -50%)",
              zIndex: 17,
              background: "#FFFDF4",
              border: `3px solid ${INK}`,
              borderRadius: 12,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 2px 5px rgba(59,46,90,.2)",
              filter: greenGlow ? "drop-shadow(0 0 10px rgba(102,187,106,.8))" : undefined,
              animation: trayHintAnim(),
            }}
          >
            <span className="text-xs font-black text-[#3B2E5A]" dir={fa ? "rtl" : "ltr"}>
              {fa ? CHIP_FA[labelIdx] : CHIP_EN[labelIdx]}
            </span>
          </div>
        );
      })}

      {/* the three copy-label kraft tags in the tray */}
      {CHIPS.map((p, ci) => {
        const dg = drags[ci];
        const isDrag = dg.dragging && !busy;
        return (
          <div
            key={`chp${ci}`}
            ref={(el) => {
              chipRefs.current[ci] = el;
            }}
            role="button"
            aria-label={fa ? `برچسب ${CHIP_FA[ci]}` : `label chip ${CHIP_EN[ci]}`}
            {...(busy ? {} : dg.bind)}
            style={{
              position: "absolute",
              left: `${pctX(p.x)}%`,
              top: `${pctY(p.y)}%`,
              width: "13%",
              minWidth: 96,
              aspectRatio: "130 / 60",
              transform: isDrag ? `translate(calc(-50% + ${dg.x}px), calc(-50% + ${dg.y}px))` : "translate(-50%, -50%)",
              zIndex: isDrag ? 30 : 20,
              cursor: busy ? "default" : isDrag ? "grabbing" : "grab",
              transition: isDrag ? "none" : "transform .4s ease",
              filter: "drop-shadow(0 3px 5px rgba(59,46,90,.25))",
              animation: trayHintAnim(),
            }}
          >
            <div style={{ width: "100%", height: "100%", background: "#FFF3CD", border: `3px solid ${INK}`, borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
              <svg viewBox="0 0 12 12" className="h-2.5 w-2.5 shrink-0" aria-hidden>
                <circle cx="6" cy="6" r="3.4" fill="#F7EFDF" stroke={INK} strokeWidth="2" />
              </svg>
              <span className="text-xs font-black text-[#3B2E5A]" dir={fa ? "rtl" : "ltr"}>
                {fa ? CHIP_FA[ci] : CHIP_EN[ci]}
              </span>
            </div>
          </div>
        );
      })}

      {/* dancing fruits after a correct relabel */}
      {dance &&
        CRATES.map((p, b) => (
          <div key={`dn${b}`} className="pointer-events-none absolute" style={{ left: `${pctX(p.x)}%`, top: `${pctY(128)}%`, width: "9%", minWidth: 60, aspectRatio: "1 / 1", transform: "translate(-50%, -50%)", zIndex: 25 }}>
            <div style={{ width: "100%", height: "100%", animation: `l506-dance .7s ease ${(b * 0.12).toFixed(2)}s infinite` }}>
              <FruitArt kind={b === 0 ? "o" : b === 1 ? "a" : "a"} />
            </div>
          </div>
        ))}

      {/* toast bubble */}
      {toast && (
        <div className="pointer-events-none absolute z-40 w-fit px-4 py-1.5" style={{ left: 0, right: 0, top: "8%", margin: "0 auto", width: "fit-content", background: "#FFF8E1", border: "3px solid #E57373", borderRadius: 999, animation: "pop-in .35s ease both", whiteSpace: "nowrap" }} role="status">
          <span className="text-xs font-black text-[#BF360C]" dir={fa ? "rtl" : "ltr"}>
            {fa ? toast.fa : toast.en}
          </span>
        </div>
      )}

      {/* celebration */}
      {celebrate && (
        <>
          <div className="pointer-events-none absolute z-40 w-fit px-4 py-1.5" style={{ left: 0, right: 0, top: "2.5%", margin: "0 auto", width: "fit-content", background: "#FFD154", color: "#3B2E5A", border: `3px solid ${INK}`, borderRadius: 999, animation: "pop-in .4s ease both", whiteSpace: "nowrap" }} role="status">
            <span className="text-sm font-black" dir={fa ? "rtl" : "ltr"}>
              {fa ? "برچسب‌ها درست شدند!" : "All labels are correct!"}
            </span>
          </div>
          {Array.from({ length: 12 }).map((_, i) => (
            <svg key={`cf${i}`} viewBox="0 0 16 16" className="pointer-events-none absolute z-40 w-[3.2%]" style={{ left: `${8 + i * 7}%`, top: "9%", animation: `confetti-fall 1.5s ${i * 0.12}s ease-in forwards` }} aria-hidden>
              <path d="M 8 1 L 10 6 L 15 6.4 L 11.2 9.8 L 12.6 14.6 L 8 12 L 3.4 14.6 L 4.8 9.8 L 1 6.4 L 6 6 Z" fill={CONFETTI_COLORS[i % CONFETTI_COLORS.length]} stroke={INK} strokeWidth="1.2" />
            </svg>
          ))}
        </>
      )}
    </Scene>
  );
}
