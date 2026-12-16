"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useGameStore } from "@/lib/game/store";
import { initAudio, startMusic, sfx, pauseForBackground } from "@/lib/game/audio";
import { tr } from "@/lib/game/i18n";
import { Brain } from "./Brain";
import MainMenu from "./screens/MainMenu";
import LevelSelect from "./screens/LevelSelect";
import Gameplay from "./screens/Gameplay";
import VictoryOverlay from "./VictoryOverlay";
import NameGate from "./NameGate";
import AdOverlay from "./AdOverlay";
import SettingsModal from "./modals/SettingsModal";
import StoreModal from "./modals/StoreModal";
import DailyModal from "./modals/DailyModal";
import ProfileModal from "./modals/ProfileModal";
import AchievementsModal from "./modals/AchievementsModal";
import AboutModal from "./modals/AboutModal";
import NewBadgeToast from "./NewBadgeToast";
import GameErrorBoundary from "./ErrorBoundary";

/* hydration gate without setState-in-effect */
const emptySubscribe = () => () => {};
const useMounted = () => useSyncExternalStore(emptySubscribe, () => true, () => false);

/* renderer-crash recovery (APK): the native wrapper reloads with ?rc=1 after
   the WebView renderer died (memory pressure on 2022-era low-end phones) —
   skip the studio splash + tap-to-start so recovery feels instant instead of
   looking like the app was closed. Lazy initial state keeps hydration safe. */
const fastBoot = () => typeof window !== "undefined" && window.location.search.includes("rc=1");

export default function GameApp() {
  /* phases: studio splash -> tap-to-start -> game */
  const [phase, setPhase] = useState<"splash" | "start">(() => (fastBoot() ? "start" : "splash"));
  const [started, setStarted] = useState(() => fastBoot());
  const mounted = useMounted();
  const lang = useGameStore((s) => s.lang);
  const screen = useGameStore((s) => s.screen);
  const playerName = useGameStore((s) => s.playerName);

  /* first gesture: unlock WebAudio */
  useEffect(() => {
    const h = () => initAudio();
    window.addEventListener("pointerdown", h, { once: true });
    return () => window.removeEventListener("pointerdown", h);
  }, []);

  /* app-wide safety net: uncaught async errors (audio unlock, chunk fetches,
     storage quota...) must never leave a frozen/white WebView on low-end
     phones — log them and stop the crash from surfacing as "app broke". */
  useEffect(() => {
    const onRejection = (e: PromiseRejectionEvent) => {
      console.error("[game] unhandled rejection:", e.reason);
      try {
        e.preventDefault();
      } catch {
        /* ignore */
      }
    };
    const onError = (e: ErrorEvent) => {
      console.error("[game] global error:", e.message);
    };
    window.addEventListener("unhandledrejection", onRejection);
    window.addEventListener("error", onError);
    return () => {
      window.removeEventListener("unhandledrejection", onRejection);
      window.removeEventListener("error", onError);
    };
  }, []);

  /* studio splash auto-advances (tap to skip) */
  useEffect(() => {
    if (phase !== "splash") return;
    const t = setTimeout(() => setPhase("start"), 2600);
    return () => clearTimeout(t);
  }, [phase]);

  /* Android system back button bridge — the APK WebView calls this.
     Returns true when the press was consumed by in-game navigation,
     false when the app is on the main menu (Android may then exit). */
  useEffect(() => {
    (window as unknown as { __handleAndroidBack?: () => boolean }).__handleAndroidBack = () => {
      const st = useGameStore.getState();
      if (st.modal) {
        st.setModal(null);
        sfx.click();
        return true;
      }
      if (st.showVictory) {
        st.setVictory(false);
        sfx.click();
        return true;
      }
      if (st.screen === "game") {
        st.setScreen("menu");
        sfx.click();
        return true;
      }
      if (st.screen === "levels") {
        st.setScreen("menu");
        sfx.whoosh();
        return true;
      }
      return false;
    };
  }, []);

  /* background music follows screen */
  useEffect(() => {
    if (!started) return;
    startMusic(screen === "game" ? "game" : "menu");
  }, [screen, started]);

  /* App lifecycle — sound must die the moment the app leaves the screen
     (Home button, app switch). Android's wrapper additionally calls
     window.__onAppPause/__onAppResume from Activity.onPause/onResume for
     devices where visibilitychange is unreliable; the web build is fully
     covered by the audio.ts visibilitychange listener below. Music restarts
     on return exactly per the player's sound settings — never overlapping. */
  useEffect(() => {
    (window as unknown as { __onAppPause?: () => void; __onAppResume?: () => void }).__onAppPause = () => {
      pauseForBackground();
    };
    (window as unknown as { __onAppResume?: () => void }).__onAppResume = () => {
      if (useGameStore.getState().soundOn || useGameStore.getState().musicOn) {
        initAudio();
      }
    };
  }, []);

  useEffect(() => {
    const onVisible = () => {
      if (!document.hidden && started) {
        startMusic(screen === "game" ? "game" : "menu");
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [screen, started]);

  /* html lang/dir for a11y */
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "fa" ? "rtl" : "ltr";
  }, [lang]);

  const font = lang === "fa" ? "Vazirmatn, Tahoma, 'Segoe UI', sans-serif" : "Fredoka, 'Segoe UI', sans-serif";

  if (!mounted) {
    return (
      <div className="min-h-dvh grid place-items-center bg-[#6C4AB6]">
        <div className="text-white/90 font-bold animate-pulse text-lg">...</div>
      </div>
    );
  }

  const advanceSplash = () => {
    sfx.chime();
    setPhase("start");
  };

  return (
    <div
      dir={lang === "fa" ? "rtl" : "ltr"}
      className="min-h-dvh w-full grid place-items-center bg-gradient-to-b from-[#33205E] to-[#6C4AB6] sm:py-4"
      style={{ fontFamily: font }}
    >
      <div
        className="relative w-full max-w-[430px] h-dvh sm:h-[min(92dvh,900px)] overflow-hidden bg-[#FAFAFA] sm:rounded-[2.2rem] sm:border-[10px] sm:border-[#33205E] shadow-[0_20px_60px_rgba(0,0,0,0.45)]"
        style={{ touchAction: "manipulation" }}
      >
        <AnimatePresence>
          {phase === "splash" && (
            <motion.div
              key="splash"
              className="absolute inset-0 z-[100] grid place-items-center cursor-pointer"
              style={{ background: "#030206" }}
              onClick={advanceSplash}
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.45, ease: "easeOut" } }}
              role="button"
              aria-label="Candy Team Game Studio"
            >
              <div className="flex flex-col items-center gap-6 px-6">
                <motion.img
                  src="/candy-team-logo.webp"
                  alt="Candy Team Game Studio"
                  className="w-full max-w-[340px] h-auto"
                  draggable={false}
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.65, ease: "easeOut" }}
                />
                <motion.div
                  className="text-[11px] font-bold tracking-[0.35em] text-white/75 uppercase"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7, duration: 0.5 }}
                >
                  {tr(lang, "presents")}
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!started ? (
          <button
            onClick={() => {
              initAudio();
              sfx.chime();
              setStarted(true);
            }}
            className="doodle-bg absolute inset-0 flex flex-col items-center justify-center gap-6 w-full text-white"
            aria-label={tr(lang, "tapToStart")}
          >
            <Brain mood="wink" className="w-44 h-44" style={{ animation: "bob 2.2s ease-in-out infinite" }} />
            <div className="text-3xl font-black text-[#FFD154] drop-shadow-[0_3px_0_rgba(51,32,94,0.6)]">{tr(lang, "appName")}</div>
            <div className="px-6 py-3 rounded-full bg-[#FFD154] text-[#33205E] font-extrabold text-lg btn-chunky" style={{ animation: "breathe 1.6s ease-in-out infinite" }}>
              {tr(lang, "tapToStart")}
            </div>
          </button>
        ) : (
          <GameErrorBoundary>
            <AnimatePresence mode="wait">
              {screen === "menu" && (
                <motion.div key="menu" className="absolute inset-0" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.25 }}>
                  <MainMenu />
                </motion.div>
              )}
              {screen === "levels" && (
                <motion.div key="levels" className="absolute inset-0" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.25 }}>
                  <LevelSelect />
                </motion.div>
              )}
              {screen === "game" && (
                <motion.div key="game" className="absolute inset-0" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.25 }}>
                  <Gameplay />
                </motion.div>
              )}
            </AnimatePresence>

            <VictoryOverlay />
            <AdOverlay />
            {playerName === "" && <NameGate />}
            <SettingsModal />
            <StoreModal />
            <DailyModal />
            <ProfileModal />
            <AchievementsModal />
            <AboutModal />
            <NewBadgeToast />
          </GameErrorBoundary>
        )}
      </div>
    </div>
  );
}
