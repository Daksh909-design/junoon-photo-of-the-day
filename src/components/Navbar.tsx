"use client";

import Image from "next/image";
import React from "react";

export type AppView = "featured" | "gallery";

interface NavbarProps {
  todayLabel: string;
  activeView: AppView;
  onLogoClick: () => void;
  onNavigateView: (view: AppView) => void;
  onLeaveFeedbackClick: () => void;
}

export function Navbar({
  todayLabel,
  activeView,
  onLogoClick,
  onNavigateView,
  onLeaveFeedbackClick,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onLogoClick}
          title="Back to Today's Photo of the Day"
          aria-label="Junoon — Return to Today's Photo of the Day"
          className="inline-flex shrink-0 items-center rounded-lg transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Image
            src="/junoon-logo.png"
            alt="Junoon — The Photography Club of NSUT"
            width={152}
            height={39}
            priority
            className="h-9 w-auto select-none sm:h-[39px]"
          />
        </button>

        <nav className="flex items-center gap-3 sm:gap-5">
          <span className="hidden rounded-full border border-border bg-surface px-3 py-1 font-mono text-xs text-ink-muted md:inline-flex">
            {todayLabel}
          </span>

          <button
            type="button"
            onClick={() => onNavigateView("featured")}
            aria-current={activeView === "featured" ? "page" : undefined}
            className={`text-xs font-medium transition-colors sm:text-sm ${
              activeView === "featured"
                ? "text-accent"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            Featured
          </button>

          <button
            type="button"
            onClick={() => onNavigateView("gallery")}
            aria-current={activeView === "gallery" ? "page" : undefined}
            className={`text-xs font-medium transition-colors sm:text-sm ${
              activeView === "gallery"
                ? "text-accent"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            Gallery
          </button>

          <button
            type="button"
            onClick={onLeaveFeedbackClick}
            className="hidden rounded-full border border-accent/40 bg-accent/10 px-3.5 py-1.5 text-xs font-medium text-accent transition-colors hover:border-accent hover:bg-accent/15 sm:inline-flex sm:text-sm"
          >
            Leave Feedback
          </button>
        </nav>
      </div>
    </header>
  );
}
