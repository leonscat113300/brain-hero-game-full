"use client";

import { ShieldCheck, Send } from "lucide-react";
import { useGameStore } from "@/lib/game/store";
import { tr } from "@/lib/game/i18n";
import { GameModal } from "../ui";
import { Brain } from "../Brain";

/* Per-language official addresses — the fa and en builds point to their own pages. */
const CONTACT = {
  fa: { website: "https://candystudio.ir", websiteLabel: "candystudio.ir" },
  en: { website: "https://candygame.bond", websiteLabel: "candygame.bond" },
};
const EMAIL = "support@candygame.bond";
const INSTAGRAM_URL = "https://www.instagram.com/candystudiogame";
const INSTAGRAM_HANDLE = "@candystudiogame";
const YOUTUBE_URL = "https://www.youtube.com/@candystudiogame";
const YOUTUBE_HANDLE = "@candystudiogame";

/* ---- beautiful brand logos (inline SVG, gradient Instagram + YouTube) ---- */
function InstagramLogo({ size = 22 }: { size?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden>
      <defs>
        <radialGradient id="igGrad" cx="30%" cy="107%" r="150%">
          <stop offset="0%" stopColor="#fdf497" />
          <stop offset="5%" stopColor="#fdf497" />
          <stop offset="45%" stopColor="#fd5949" />
          <stop offset="60%" stopColor="#d6249f" />
          <stop offset="90%" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      <rect x="3" y="3" width="42" height="42" rx="13" fill="url(#igGrad)" />
      <rect x="3" y="3" width="42" height="42" rx="13" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1.6" />
      <rect x="13" y="13" width="22" height="22" rx="7" fill="none" stroke="#fff" strokeWidth="3" />
      <circle cx="24" cy="24" r="5.5" fill="none" stroke="#fff" strokeWidth="3" />
      <circle cx="31.2" cy="16.8" r="2.1" fill="#fff" />
    </svg>
  );
}

function YouTubeLogo({ size = 22 }: { size?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden>
      <rect x="2" y="9" width="44" height="30" rx="9" fill="#FF0000" />
      <rect x="2" y="9" width="44" height="30" rx="9" fill="none" stroke="#c90000" strokeWidth="1.6" />
      <path d="M20 17.5 L31 24 L20 30.5 Z" fill="#fff" />
    </svg>
  );
}

function WebsiteLogo({ size = 22 }: { size?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden>
      <defs>
        <linearGradient id="webGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1EC8CF" />
          <stop offset="100%" stopColor="#3B6FE0" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="20" fill="url(#webGrad)" />
      <circle cx="24" cy="24" r="20" fill="none" stroke="rgba(255,255,255,.4)" strokeWidth="1.6" />
      <ellipse cx="24" cy="24" rx="9" ry="20" fill="none" stroke="#fff" strokeWidth="2.6" />
      <path d="M4 24 h40 M6.5 15 h35 M6.5 33 h35" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function MailLogo({ size = 22 }: { size?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden>
      <defs>
        <linearGradient id="mailGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFD154" />
          <stop offset="100%" stopColor="#E8A81C" />
        </linearGradient>
      </defs>
      <rect x="3" y="9" width="42" height="30" rx="7" fill="url(#mailGrad)" />
      <rect x="3" y="9" width="42" height="30" rx="7" fill="none" stroke="#B97E0A" strokeWidth="1.6" />
      <path d="M6 13 L24 27 L42 13" fill="none" stroke="#33205E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function AboutModal() {
  const lang = useGameStore((s) => s.lang);
  const open = useGameStore((s) => s.modal === "about");
  const setModal = useGameStore((s) => s.setModal);
  const contact = CONTACT[lang];

  /* every row: brand logo + label + address; the whole row opens the page */
  const rows = [
    {
      key: "web",
      href: contact.website,
      label: tr(lang, "website"),
      value: contact.websiteLabel,
      logo: <WebsiteLogo />,
      ltr: true,
    },
    {
      key: "mail",
      href: `mailto:${EMAIL}`,
      label: tr(lang, "emailUs"),
      value: EMAIL,
      logo: <MailLogo />,
      ltr: true,
    },
    {
      key: "ig",
      href: INSTAGRAM_URL,
      label: "Instagram",
      value: INSTAGRAM_HANDLE,
      logo: <InstagramLogo />,
      ltr: true,
    },
    {
      key: "yt",
      href: YOUTUBE_URL,
      label: "YouTube",
      value: YOUTUBE_HANDLE,
      logo: <YouTubeLogo />,
      ltr: true,
    },
  ];

  return (
    <GameModal open={open} onClose={() => setModal(null)} title={tr(lang, "about")} accent="#33205E" lang={lang}>
      <div className="space-y-4 text-center">
        <Brain mood="wink" className="mx-auto h-16 w-16" />
        <h3 className="text-2xl font-black text-[#FFD154]" style={{ textShadow: "0 2px 0 #33205E" }}>
          {tr(lang, "appName")}
        </h3>
        <p className="text-sm font-bold leading-7 text-[#3B2E5A]">{tr(lang, "aboutText")}</p>

        {/* contact card — logo rows, each one opens its real page */}
        <div className="rounded-2xl border-[3px] border-[#3B2E5A] bg-[#F3F0FA] p-3">
          <div className="mb-2 flex items-center gap-1.5 font-black text-[#3B2E5A]">
            <Send size={16} className="text-[#6C4AB6]" aria-hidden />
            {tr(lang, "followUs")}
          </div>
          <div className="space-y-2">
            {rows.map((r) => (
              <a
                key={r.key}
                href={r.href}
                target={r.href.startsWith("mailto:") ? undefined : "_blank"}
                rel="noopener noreferrer"
                className="group flex w-full items-center gap-3 rounded-xl border-[3px] border-[#3B2E5A] bg-white px-3 py-2.5 text-start shadow-[0_3px_0_rgba(59,46,90,0.25)] transition-transform active:scale-[0.98]"
                aria-label={`${r.label}: ${r.value}`}
              >
                <span
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-[3px] border-[#3B2E5A] bg-white shadow-inner"
                  aria-hidden
                >
                  {r.logo}
                </span>
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block text-[11px] font-black uppercase tracking-wider text-[#8B84A3]">{r.label}</span>
                  <span dir="ltr" className="block truncate text-sm font-extrabold text-[#33205E] underline decoration-[#E8A81C] decoration-2 underline-offset-2">
                    {r.value}
                  </span>
                </span>
                <Send size={15} className="shrink-0 text-[#6C4AB6] transition-transform group-hover:-translate-x-0.5 rtl:rotate-180" aria-hidden />
              </a>
            ))}
          </div>
          <p className="mt-2 text-[10px] font-bold text-[#8B84A3]">{tr(lang, "opensPage")}</p>
        </div>

        {/* privacy card */}
        <div className="rounded-2xl border-[3px] border-[#3B2E5A] bg-[#F3F0FA] p-3 text-start">
          <div className="flex items-center gap-1.5 font-black text-[#3B2E5A]">
            <ShieldCheck size={18} className="text-[#4CAF50]" aria-hidden />
            {tr(lang, "privacy")}
          </div>
          <p className="mt-1.5 text-xs font-bold leading-6 text-[#3B2E5A]/75">{tr(lang, "privacyText")}</p>
        </div>
      </div>
    </GameModal>
  );
}
