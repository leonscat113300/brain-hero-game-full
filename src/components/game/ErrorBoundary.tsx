"use client";

import React from "react";
import { RotateCcw, ChevronRight, ChevronLeft, Puzzle } from "lucide-react";
import { useGameStore } from "@/lib/game/store";

interface Props {
  children: React.ReactNode;
  /** when provided, the retry button remounts the subtree via a new key */
  onRetry?: () => void;
  /** compact = level-scoped fallback, full = whole-app fallback */
  compact?: boolean;
}

interface State {
  error: Error | null;
}

/**
 * Keeps one broken level (or screen) from white-screening the whole app —
 * the #1 cause of "the game crashed" on mobile WebViews.
 */
export default class GameErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("[game] caught runtime error:", error, info.componentStack);
  }

  handleRetry = () => {
    this.setState({ error: null });
    this.props.onRetry?.();
  };

  handleBack = () => {
    this.setState({ error: null });
    useGameStore.getState().setScreen("menu");
  };

  render() {
    if (this.state.error) {
      const lang = useGameStore.getState().lang;
      const Back = lang === "fa" ? ChevronRight : ChevronLeft;
      const compact = this.props.compact;
      return (
        <div
          className={`grid place-items-center px-6 text-center ${compact ? "h-full w-full" : "min-h-dvh w-full"}`}
          style={{ background: compact ? "transparent" : "#33205E" }}
          role="alert"
        >
          <div className="max-w-[320px]">
            <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-[#FFE4EE]">
              <Puzzle size={34} strokeWidth={2.4} className="text-[#F25287]" aria-hidden />
            </div>
            <h2 className="mb-2 text-lg font-black text-[#3B2E5A]">
              {lang === "fa" ? "یک خطای کوچک پیش آمد!" : "Something went wrong!"}
            </h2>
            <p className="mb-4 text-sm font-bold leading-6 text-[#6B6584]">
              {lang === "fa"
                ? "نگران نباش، بقیه‌ی بازی سالم است. می‌توانی همین مرحله را دوباره امتحان کنی."
                : "Don't worry, the rest of the game is fine. You can retry this part."}
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={this.handleRetry}
                className="btn-chunky flex items-center gap-2 rounded-xl border-[3px] border-[#3B2E5A] bg-[#FFD154] px-4 py-2.5 text-sm font-black text-[#3B2E5A]"
              >
                <RotateCcw size={16} strokeWidth={3} aria-hidden />
                {lang === "fa" ? "تلاش دوباره" : "Retry"}
              </button>
              <button
                onClick={this.handleBack}
                className="btn-chunky flex items-center gap-2 rounded-xl border-[3px] border-[#3B2E5A] bg-white px-4 py-2.5 text-sm font-black text-[#3B2E5A]"
              >
                <Back size={16} strokeWidth={3} aria-hidden />
                {lang === "fa" ? "منو" : "Menu"}
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
