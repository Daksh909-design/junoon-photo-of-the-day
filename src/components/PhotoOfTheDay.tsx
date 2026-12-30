"use client";

import Image from "next/image";
import React, { useCallback, useEffect, useState } from "react";
import { PhotoEntry } from "@/types/photography";

interface PhotoOfTheDayProps {
  editions: PhotoEntry[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
}

export function PhotoOfTheDay({
  editions,
  activeIndex,
  onSelectIndex,
}: PhotoOfTheDayProps) {
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const photo = editions[activeIndex];
  const isTodayFeature = photo.daysAgo === 0;

  const goPrev = useCallback(() => {
    onSelectIndex((activeIndex - 1 + editions.length) % editions.length);
  }, [activeIndex, editions.length, onSelectIndex]);

  const goNext = useCallback(() => {
    onSelectIndex((activeIndex + 1) % editions.length);
  }, [activeIndex, editions.length, onSelectIndex]);

  useEffect(() => {
    if (!isLightboxOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsLightboxOpen(false);
      } else if (event.key === "ArrowLeft") {
        goPrev();
      } else if (event.key === "ArrowRight") {
        goNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isLightboxOpen, goPrev, goNext]);

  const handleJumpToFeedback = () => {
    const section = document.getElementById("feedback");
    if (section) {
      section.scrollIntoView({ behavior: "smooth" });
    }
    window.setTimeout(() => {
      const nameInput = document.getElementById("visitor-name");
      if (nameInput) {
        nameInput.focus({ preventScroll: true });
      }
    }, 450);
  };

  return (
    <section
      id="photo-of-the-day"
      className="mx-auto max-w-6xl px-4 pb-12 pt-8 sm:px-6 sm:pt-12 lg:px-8"
    >
      {/* Section Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="relative flex h-2.5 w-2.5">
            {isTodayFeature && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
            )}
            <span
              className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                isTodayFeature ? "bg-accent" : "bg-ink-muted"
              }`}
            />
          </span>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
            Photo of the Day
          </span>
          <span className="text-border">•</span>
          <span className="font-mono text-xs text-ink">
            Edition #{photo.editionNumber}
          </span>
          <span className="hidden text-border sm:inline">•</span>
          <span className="hidden font-mono text-xs text-ink-muted sm:inline">
            {photo.formattedDate}
          </span>
        </div>

        {/* Dynamic Edition Switcher (strictly newest -> oldest) */}
        <div
          className="flex flex-wrap items-center gap-1 rounded-full border border-border bg-surface p-1"
          role="tablist"
          aria-label="Switch featured photograph edition"
        >
          {editions.map((item, idx) => {
            const selected = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => onSelectIndex(idx)}
                className={`rounded-full px-3 py-1 font-mono text-xs transition-all ${
                  selected
                    ? "bg-accent font-medium text-canvas shadow-sm"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                {item.daysAgo === 0
                  ? `Today (#${item.editionNumber})`
                  : `#${item.editionNumber}`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Showcase Card */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left: Framed Photograph + Recent Editions Strip */}
        <div className="space-y-4 lg:col-span-7">
          <div className="group relative overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl shadow-black/50">
            <div
              key={photo.id}
              onClick={() => setIsLightboxOpen(true)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setIsLightboxOpen(true);
                }
              }}
              aria-label={`Open full frame view of ${photo.title}`}
              className="animate-fade-in relative aspect-[16/9] w-full cursor-zoom-in overflow-hidden bg-surface-elevated focus:outline-none"
            >
              <Image
                src={photo.imageUrl}
                alt={photo.imageAlt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-70 transition-opacity duration-300 group-hover:opacity-90" />
            </div>

            {/* Bottom Metadata & Action Bar */}
            <div className="flex items-center justify-between gap-3 border-t border-border/80 bg-surface/95 px-4 py-3 sm:px-5">
              <div className="flex min-w-0 items-center gap-2 text-xs text-ink-muted">
                <svg
                  className="h-3.5 w-3.5 shrink-0 text-accent"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span className="truncate">{photo.location}</span>
              </div>

              <button
                type="button"
                onClick={() => setIsLightboxOpen(true)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-surface-elevated px-2.5 py-1.5 font-mono text-[11px] text-ink transition-colors hover:border-accent/60 hover:text-accent"
              >
                <svg
                  className="h-3.5 w-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="15 3 21 3 21 9" />
                  <polyline points="9 21 3 21 3 15" />
                  <line x1="21" y1="3" x2="14" y2="10" />
                  <line x1="3" y1="21" x2="10" y2="14" />
                </svg>
                View Full Frame
              </button>
            </div>
          </div>

          {/* Recent Editions Thumbnail Strip */}
          <div className="grid grid-cols-3 gap-3">
            {editions.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectIndex(idx)}
                  aria-current={selected ? "true" : undefined}
                  className={`group overflow-hidden rounded-xl border text-left transition-all ${
                    selected
                      ? "border-accent bg-surface ring-1 ring-accent/40"
                      : "border-border bg-surface/60 hover:border-ink-muted/50"
                  }`}
                >
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-surface-elevated">
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      sizes="(max-width: 640px) 30vw, 200px"
                      className={`object-cover transition-all duration-300 ${
                        selected
                          ? "opacity-100"
                          : "opacity-65 group-hover:scale-105 group-hover:opacity-90"
                      }`}
                    />
                  </div>
                  <div className="px-2.5 py-2">
                    <p
                      className={`font-mono text-[10px] ${
                        selected ? "text-accent" : "text-ink-muted"
                      }`}
                    >
                      #{item.editionNumber} •{" "}
                      {item.daysAgo === 0
                        ? "Today"
                        : item.daysAgo === 1
                          ? "Yesterday"
                          : "Archive"}
                    </p>
                    <p className="mt-0.5 truncate text-xs font-medium text-ink">
                      {item.title}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Editorial Details & EXIF */}
        <div
          key={`details-${photo.id}`}
          className="animate-fade-in flex flex-col justify-between space-y-6 lg:col-span-5"
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-md border px-2.5 py-0.5 font-mono text-[11px] ${
                  isTodayFeature
                    ? "border-accent/30 bg-accent/10 text-accent"
                    : "border-border bg-surface text-ink-muted"
                }`}
              >
                {photo.badgeLabel}
              </span>
              {photo.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-border bg-surface px-2.5 py-0.5 font-mono text-[11px] text-ink-muted"
                >
                  {tag}
                </span>
              ))}
            </div>

            <h1 className="font-serif text-4xl tracking-tight text-ink sm:text-5xl">
              {photo.title}
            </h1>

            <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
              {photo.description}
            </p>
          </div>

          {/* Photographer & Camera Metadata Card */}
          <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between border-b border-border/80 pb-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                  Curated By
                </p>
                <p className="mt-0.5 text-sm font-medium text-ink">
                  {photo.photographer}
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                  Body
                </p>
                <p className="mt-0.5 font-mono text-xs text-ink">
                  {photo.exif.camera}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2">
              <div className="rounded-xl bg-surface-elevated/70 px-3 py-2">
                <span className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  Lens
                </span>
                <span className="font-mono text-xs text-ink">
                  {photo.exif.lens}
                </span>
              </div>
              <div className="rounded-xl bg-surface-elevated/70 px-3 py-2">
                <span className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  Aperture
                </span>
                <span className="font-mono text-xs text-ink">
                  {photo.exif.aperture}
                </span>
              </div>
              <div className="rounded-xl bg-surface-elevated/70 px-3 py-2">
                <span className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  Shutter
                </span>
                <span className="font-mono text-xs text-ink">
                  {photo.exif.shutter}
                </span>
              </div>
              <div className="rounded-xl bg-surface-elevated/70 px-3 py-2">
                <span className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  ISO
                </span>
                <span className="font-mono text-xs text-ink">
                  {photo.exif.iso}
                </span>
              </div>
            </div>
          </div>

          {/* Prompt to Feedback */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-surface/60 px-4 py-3 text-xs text-ink-muted">
            <span>What stood out to you in this frame?</span>
            <button
              type="button"
              onClick={handleJumpToFeedback}
              className="shrink-0 font-mono font-medium text-accent transition-colors hover:underline"
            >
              Share thoughts ↓
            </button>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox Modal with Prev / Next Navigation */}
      {isLightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Full resolution view of ${photo.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onClick={() => setIsLightboxOpen(false)}
        >
          <div
            className="relative max-h-[92vh] w-full max-w-5xl overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <p className="truncate font-serif text-xl text-ink sm:text-2xl">
                  {photo.title}
                </p>
                <p className="truncate font-mono text-[11px] text-ink-muted">
                  Edition #{photo.editionNumber} • {photo.formattedDate} •{" "}
                  {photo.location}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous edition"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-elevated text-ink transition-colors hover:border-accent hover:text-accent"
                >
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next edition"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-elevated text-ink transition-colors hover:border-accent hover:text-accent"
                >
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => setIsLightboxOpen(false)}
                  className="rounded-lg border border-border bg-surface-elevated px-3 py-1.5 font-mono text-xs text-ink transition-colors hover:border-accent hover:text-accent"
                >
                  ESC
                </button>
              </div>
            </div>

            <div className="relative h-[68vh] w-full bg-black sm:h-[74vh]">
              <Image
                key={`lightbox-${photo.id}`}
                src={photo.imageUrl}
                alt={photo.imageAlt}
                fill
                sizes="90vw"
                className="animate-fade-in object-contain"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface px-4 py-2.5 font-mono text-[11px] text-ink-muted sm:px-5">
              <span>
                {photo.exif.camera} • {photo.exif.lens} • {photo.exif.aperture}{" "}
                • {photo.exif.shutter} • ISO {photo.exif.iso}
              </span>
              <span className="hidden sm:inline">
                Use ← / → keys to browse editions
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
