"use client";

import { ShieldCheck, Mail, Send } from "lucide-react";
import { useGameStore } from "@/lib/game/store";
import { tr } from "@/lib/game/i18n";
import { GameModal } from "../ui";
import { Brain } from "../Brain";

/* ------------------------------------------------------------------ */
/* Brand contact rows with hand-drawn SVG logos.                       */
/* fa build: candystudio.ir — en build: candygame.bond                 */
/* email: support@candygame.bond · socials: @candystudiogame           */
/* ------------------------------------------------------------------ */

const SITE = { fa: "candystudio.ir", en: "candygame.bond" };
const SITE_URL = { fa: "https://candystudio.ir", en: "https://candygame.bond" };
const EMAIL = "support@candygame.bond";
const SOCIAL_HANDLE = "@candystudiogame";
const INSTAGRAM_URL = "https://instagram.com/candystudiogame";
const YOUTUBE_URL = "https://youtube.com/@candystudiogame";

/** Globe logo for the website row. */
function WebLogo() {
  return (
    <svg viewBox="0 0 44 44" className="h-6 w-6" aria-hidden>
      <defs>
        <linearGradient id="lg-web" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#42A5F5" />
          <stop offset="100%" stopColor="#1E88E5" />
        </linearGradient>
      </defs>
      <circle cx="22" cy="22" r="17" fill="url(#lg-web)" stroke="#1565C0" strokeWidth="2.4" />
      <ellipse cx="22" cy="22" rx="8" ry="17" fill="none" stroke="#E3F2FD" strokeWidth="2" />
      <line x1="5" y1="22" x2="39" y2="22" stroke="#E3F2FD" strokeWidth="2" />
      <path d="M8 14 Q22 20 36 14 M8 30 Q22 24 36 30" fill="none" stroke="#E3F2FD" strokeWidth="2" />
      <circle cx="30" cy="14" r="4.5" fill="#FFD154" stroke="#C9A227" strokeWidth="1.6" />
    </svg>
  );
}

/** Envelope logo for the email row. */
function MailLogo() {
  return (
    <svg viewBox="0 0 44 44" className="h-6 w-6" aria-hidden>
      <defs>
        <linearGradient id="lg-mail" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFD154" />
          <stop offset="100%" stopColor="#E8A81C" />
        </linearGradient>
      </defs>
      <rect x="5" y="11" width="34" height="22" rx="5" fill="url(#lg-mail)" stroke="#B97E0A" strokeWidth="2.2" />
      <path d="M7 14 L22 26 L37 14" fill="none" stroke="#7A5607" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="34" cy="12" r="5" fill="#4CAF50" stroke="#2E7D32" strokeWidth="1.6" />
      <path d="M32 12 l1.6 1.6 2.8 -3" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Instagram logo: gradient rounded square, lens outline, highlight dot. */
function InstagramLogo() {
  return (
    <svg viewBox="0 0 44 44" className="h-6 w-6" aria-hidden>
      <defs>
        <linearGradient id="lg-ig" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#F9CE34" />
          <stop offset="45%" stopColor="#EE2A7B" />
          <stop offset="100%" stopColor="#6228D7" />
        </linearGradient>
      </defs>
      <rect x="5" y="5" width="34" height="34" rx="10" fill="url(#lg-ig)" />
      <rect x="12" y="12" width="20" height="20" rx="6" fill="none" stroke="#fff" strokeWidth="2.6" />
      <circle cx="22" cy="22" r="5" fill="none" stroke="#fff" strokeWidth="2.6" />
      <circle cx="28.4" cy="15.6" r="1.8" fill="#fff" />
    </svg>
  );
}

/** YouTube logo: red rounded rectangle with white play triangle. */
function YouTubeLogo() {
  return (
    <svg viewBox="0 0 44 44" className="h-6 w-6" aria-hidden>
      <rect x="3" y="9" width="38" height="26" rx="8" fill="#FF0000" stroke="#C62828" strokeWidth="1.6" />
      <path d="M18 16.5 L28 22 L18 27.5 Z" fill="#fff" />
    </svg>
  );
}

function ContactRow({
  label,
  value,
  href,
  logo,
  external,
}: {
  label: string;
  value: string;
  href: string;
  logo: React.ReactNode;
  external?: boolean;
}) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="group flex w-full items-center gap-3 rounded-xl border-[3px] border-[#3B2E5A] bg-white px-3 py-2.5 text-start shadow-[0_3px_0_rgba(59,46,90,0.25)] transition-transform active:scale-[0.98]"
      aria-label={`${label}: ${value}`}
    >
      <span
        className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-[3px] border-[#3B2E5A] shadow-inner"
        style={{ background: "linear-gradient(145deg,#FFF8E1 0%,#FFE9AE 100%)" }}
        aria-hidden
      >
        {logo}
      </span>
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block text-[11px] font-black uppercase tracking-wider text-[#8B84A3]">{label}</span>
        <span dir="ltr" className="block truncate text-sm font-extrabold text-[#33205E] underline decoration-[#E8A81C] decoration-2 underline-offset-2">
          {value}
        </span>
      </span>
      <Send size={15} className="shrink-0 text-[#6C4AB6] transition-transform group-hover:-translate-x-0.5 rtl:rotate-180" aria-hidden />
    </a>
  );
}

export default function AboutModal() {
  const lang = useGameStore((s) => s.lang);
  const open = useGameStore((s) => s.modal === "about");
  const setModal = useGameStore((s) => s.setModal);

  return (
    <GameModal open={open} onClose={() => setModal(null)} title={tr(lang, "about")} accent="#33205E" lang={lang}>
      <div className="space-y-4 text-center">
        <Brain mood="wink" className="mx-auto h-16 w-16" />
        <h3 className="text-2xl font-black text-[#FFD154]" style={{ textShadow: "0 2px 0 #33205E" }}>
          {tr(lang, "appName")}
        </h3>
        <p className="text-sm font-bold leading-7 text-[#3B2E5A]">{tr(lang, "aboutText")}</p>

        {/* contact card — website, email and socials with brand logos */}
        <div className="rounded-2xl border-[3px] border-[#3B2E5A] bg-[#F3F0FA] p-3">
          <div className="mb-2 flex items-center gap-1.5 font-black text-[#3B2E5A]">
            <Send size={16} className="text-[#6C4AB6]" aria-hidden />
            {tr(lang, "contactUs")}
          </div>
          <div className="space-y-2">
            <ContactRow
              label={tr(lang, "website")}
              value={SITE[lang]}
              href={SITE_URL[lang]}
              logo={<WebLogo />}
              external
            />
            <ContactRow
              label={tr(lang, "emailUs")}
              value={EMAIL}
              href={`mailto:${EMAIL}`}
              logo={<MailLogo />}
            />
            <ContactRow
              label="Instagram"
              value={SOCIAL_HANDLE}
              href={INSTAGRAM_URL}
              logo={<InstagramLogo />}
              external
            />
            <ContactRow
              label="YouTube"
              value={SOCIAL_HANDLE}
              href={YOUTUBE_URL}
              logo={<YouTubeLogo />}
              external
            />
          </div>
          <div className="mt-2 flex items-center justify-center gap-1.5 text-[11px] font-black text-[#8B84A3]">
            <span>{tr(lang, "followUs")}</span>
            <span dir="ltr" className="font-black text-[#33205E]">@candystudiogame</span>
          </div>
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
