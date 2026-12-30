"use client";

import Image from "next/image";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  GALLERY_CATEGORIES,
  INITIAL_GALLERY_SUBMISSIONS,
} from "@/data/gallery";
import { GalleryCategory, GallerySubmission } from "@/types/photography";

const GALLERY_STORAGE_KEY = "junoon_gallery_submissions_v1";
const VOTES_STORAGE_KEY = "junoon_gallery_votes_v1";
const PICK_STORAGE_KEY = "junoon_tomorrow_pick_v1";
const MAX_UPLOAD_BATCH = 6;

interface StagedPhoto {
  id: string;
  title: string;
  dataUrl: string;
}

interface GallerySectionProps {
  nextEditionNumber: number;
}

function titleFromFilename(name: string): string {
  return name
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 48);
}

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.onload = () => {
      const img = document.createElement("img");
      img.onerror = () => reject(new Error("Invalid image file."));
      img.onload = () => {
        const maxDim = 960;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function GallerySection({ nextEditionNumber }: GallerySectionProps) {
  const [entries, setEntries] = useState<GallerySubmission[]>(
    INITIAL_GALLERY_SUBMISSIONS
  );
  const [votedIds, setVotedIds] = useState<string[]>([]);
  const [selectedWinnerId, setSelectedWinnerId] = useState<string | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  // Filters & Modes
  const [activeCategory, setActiveCategory] = useState<GalleryCategory | "All">(
    "All"
  );
  const [sortBy, setSortBy] = useState<"newest" | "votes">("votes");
  const [societyMode, setSocietyMode] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [lightboxEntry, setLightboxEntry] = useState<GallerySubmission | null>(
    null
  );

  // Upload form state
  const [stagedPhotos, setStagedPhotos] = useState<StagedPhoto[]>([]);
  const [photographer, setPhotographer] = useState("");
  const [role, setRole] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState<GalleryCategory>("Street");
  const [isDragging, setIsDragging] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const savedEntries = window.localStorage.getItem(GALLERY_STORAGE_KEY);
      if (savedEntries) {
        const parsed = JSON.parse(savedEntries) as GallerySubmission[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setEntries(parsed);
        }
      }
      const savedVotes = window.localStorage.getItem(VOTES_STORAGE_KEY);
      if (savedVotes) {
        const parsedVotes = JSON.parse(savedVotes) as string[];
        if (Array.isArray(parsedVotes)) {
          setVotedIds(parsedVotes);
        }
      }
      const savedPick = window.localStorage.getItem(PICK_STORAGE_KEY);
      if (savedPick) {
        setSelectedWinnerId(savedPick);
      }
    } catch {
      // Ignore storage read errors
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(GALLERY_STORAGE_KEY, JSON.stringify(entries));
    } catch {
      setUploadError(
        "Browser storage is full. Please remove an older upload before adding more photos."
      );
    }
  }, [entries, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(VOTES_STORAGE_KEY, JSON.stringify(votedIds));
    } catch {
      // Ignore storage write errors
    }
  }, [votedIds, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      if (selectedWinnerId) {
        window.localStorage.setItem(PICK_STORAGE_KEY, selectedWinnerId);
      } else {
        window.localStorage.removeItem(PICK_STORAGE_KEY);
      }
    } catch {
      // Ignore storage write errors
    }
  }, [selectedWinnerId, isHydrated]);

  useEffect(() => {
    if (!lightboxEntry) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxEntry(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxEntry]);

  const winnerEntry = useMemo(
    () => entries.find((e) => e.id === selectedWinnerId) ?? null,
    [entries, selectedWinnerId]
  );

  const visibleEntries = useMemo(() => {
    const filtered =
      activeCategory === "All"
        ? entries
        : entries.filter((item) => item.category === activeCategory);
    if (sortBy === "votes") {
      return [...filtered].sort((a, b) => b.votes - a.votes);
    }
    return filtered;
  }, [entries, activeCategory, sortBy]);

  const contributorCount = useMemo(() => {
    const names = new Set(entries.map((e) => e.photographer.toLowerCase()));
    return names.size;
  }, [entries]);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploadError(null);
    setUploadSuccess(null);

    const imageFiles = Array.from(fileList).filter((file) =>
      file.type.startsWith("image/")
    );
    if (imageFiles.length === 0) {
      setUploadError("Please select valid image files (JPG, PNG, or WebP).");
      return;
    }

    const remainingSlots = MAX_UPLOAD_BATCH - stagedPhotos.length;
    if (remainingSlots <= 0) {
      setUploadError(
        `You can stage up to ${MAX_UPLOAD_BATCH} photos per submission batch.`
      );
      return;
    }

    const batch = imageFiles.slice(0, remainingSlots);
    setIsCompressing(true);
    try {
      const processed: StagedPhoto[] = [];
      for (const file of batch) {
        const dataUrl = await compressImageToDataUrl(file);
        processed.push({
          id: `staged-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          title: titleFromFilename(file.name) || "Untitled Shot",
          dataUrl,
        });
      }
      setStagedPhotos((prev) => [...prev, ...processed]);
      if (imageFiles.length > remainingSlots) {
        setUploadError(
          `Added the first ${remainingSlots} photos (max ${MAX_UPLOAD_BATCH} per batch).`
        );
      }
    } catch {
      setUploadError("One of the selected images could not be processed.");
    } finally {
      setIsCompressing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleSubmitBatch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setUploadError(null);
    setUploadSuccess(null);

    const trimmedName = photographer.trim();
    if (trimmedName.length < 2) {
      setUploadError("Please enter your name before submitting.");
      return;
    }
    if (stagedPhotos.length === 0) {
      setUploadError("Please add at least one photograph to submit.");
      return;
    }

    const newEntries: GallerySubmission[] = stagedPhotos.map((shot, idx) => ({
      id: `entry-user-${Date.now()}-${idx}`,
      title: shot.title.trim() || `Untitled #${idx + 1}`,
      photographer: trimmedName,
      role: role.trim() || "NSUT Student",
      location: location.trim() || "NSUT Campus, New Delhi",
      category,
      imageUrl: shot.dataUrl,
      submittedAt: "Just now",
      votes: 1,
      isUserSubmitted: true,
    }));

    setEntries((prev) => [...newEntries, ...prev]);
    setVotedIds((prev) => [...newEntries.map((item) => item.id), ...prev]);
    setStagedPhotos([]);
    setLocation("");
    setSortBy("newest");
    setActiveCategory("All");
    setUploadSuccess(
      `Uploaded ${newEntries.length} ${
        newEntries.length === 1 ? "photo" : "photos"
      } for Edition #${nextEditionNumber} consideration.`
    );
  };

  const handleToggleVote = (id: string) => {
    const alreadyVoted = votedIds.includes(id);
    setVotedIds((prev) =>
      alreadyVoted ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setEntries((prev) =>
      prev.map((entry) =>
        entry.id === id
          ? {
              ...entry,
              votes: Math.max(0, entry.votes + (alreadyVoted ? -1 : 1)),
            }
          : entry
      )
    );
  };

  const handleDeleteEntry = (id: string) => {
    setEntries((prev) => prev.filter((item) => item.id !== id));
    setVotedIds((prev) => prev.filter((item) => item !== id));
    if (selectedWinnerId === id) {
      setSelectedWinnerId(null);
    }
    if (lightboxEntry?.id === id) {
      setLightboxEntry(null);
    }
  };

  return (
    <section
      id="community-gallery"
      className="animate-fade-in mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 sm:pt-12 lg:px-8"
    >
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-accent" />
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
              Open Submissions
            </span>
            <span className="text-border">•</span>
            <span className="font-mono text-xs text-ink-muted">
              Compete for Edition #{nextEditionNumber}
            </span>
          </div>
          <h1 className="font-serif text-4xl tracking-tight text-ink sm:text-5xl">
            Community Gallery
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
            Submit your best shots—one frame or a full set—and upvote your
            favorites. Junoon members pick the next day&apos;s featured{" "}
            <span className="text-ink">Photo of the Day</span> from the gallery.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setSocietyMode((prev) => !prev)}
            aria-pressed={societyMode}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 font-mono text-xs transition-colors ${
              societyMode
                ? "border-accent bg-accent/15 text-accent"
                : "border-border bg-surface text-ink-muted hover:text-ink"
            }`}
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
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
            {societyMode ? "Society Mode: On" : "Society Pick Mode"}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsUploadOpen((prev) => !prev);
              setUploadError(null);
              setUploadSuccess(null);
            }}
            className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2 text-sm font-semibold text-canvas transition-colors hover:bg-accent-soft"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            {isUploadOpen ? "Close Upload" : "Submit Photos"}
          </button>
        </div>
      </div>

      {/* Stats Strip */}
      <div className="mb-6 flex flex-wrap items-center gap-3 font-mono text-xs text-ink-muted">
        <span className="rounded-lg border border-border bg-surface px-3 py-1.5">
          <strong className="text-ink">{entries.length}</strong> entries
        </span>
        <span className="rounded-lg border border-border bg-surface px-3 py-1.5">
          <strong className="text-ink">{contributorCount}</strong> photographers
        </span>
        <span className="rounded-lg border border-border bg-surface px-3 py-1.5">
          Next feature:{" "}
          <strong className="text-accent">Edition #{nextEditionNumber}</strong>
        </span>
      </div>

      {/* Winner Banner (when a Junoon member selects tomorrow's feature) */}
      {winnerEntry && (
        <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-accent/40 bg-accent/10 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex items-center gap-4">
            <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-accent/40 bg-surface">
              <img
                src={winnerEntry.imageUrl}
                alt={winnerEntry.title}
                className="h-full w-full object-cover"
              />
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
                Selected for Tomorrow • Edition #{nextEditionNumber}
              </p>
              <p className="mt-0.5 font-serif text-2xl text-ink">
                {winnerEntry.title}
              </p>
              <p className="font-mono text-xs text-ink-muted">
                by {winnerEntry.photographer} ({winnerEntry.role})
              </p>
            </div>
          </div>

          {societyMode && (
            <button
              type="button"
              onClick={() => setSelectedWinnerId(null)}
              className="self-start rounded-lg border border-accent/40 px-3 py-1.5 font-mono text-xs text-accent transition-colors hover:bg-accent/10 sm:self-auto"
            >
              Clear Pick
            </button>
          )}
        </div>
      )}

      {/* Multi-Photo Upload Drawer */}
      {isUploadOpen && (
        <form
          onSubmit={handleSubmitBatch}
          noValidate
          className="animate-fade-in mb-10 space-y-5 rounded-2xl border border-border bg-surface p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 pb-3">
            <div>
              <h2 className="font-serif text-2xl text-ink">
                Upload Shots for Consideration
              </h2>
              <p className="font-mono text-[11px] text-ink-muted">
                Select up to {MAX_UPLOAD_BATCH} photos at once. Stored locally
                in your browser for this demo.
              </p>
            </div>
            {stagedPhotos.length > 0 && (
              <span className="rounded-full border border-accent/40 bg-accent/10 px-3 py-1 font-mono text-xs text-accent">
                {stagedPhotos.length} staged
              </span>
            )}
          </div>

          {/* Drag & Drop Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              void handleFiles(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors ${
              isDragging
                ? "border-accent bg-accent/10"
                : "border-border bg-canvas/70 hover:border-accent/60"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*"
              onChange={(e) => void handleFiles(e.target.files)}
              className="hidden"
            />
            <svg
              className="mb-2 h-7 w-7 text-accent"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <p className="text-sm font-medium text-ink">
              {isCompressing
                ? "Optimizing selected photos..."
                : "Drop multiple photos here, or click to browse"}
            </p>
            <p className="mt-1 font-mono text-[11px] text-ink-muted">
              JPG, PNG, or WebP • Automatically resized for smooth uploads
            </p>
          </div>

          {/* Staged Photo Previews */}
          {stagedPhotos.length > 0 && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {stagedPhotos.map((shot) => (
                <div
                  key={shot.id}
                  className="overflow-hidden rounded-xl border border-border bg-canvas"
                >
                  <div className="relative aspect-[16/10] w-full bg-surface-elevated">
                    <img
                      src={shot.dataUrl}
                      alt={shot.title}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setStagedPhotos((prev) =>
                          prev.filter((item) => item.id !== shot.id)
                        )
                      }
                      aria-label={`Remove ${shot.title}`}
                      className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/75 font-mono text-xs text-ink transition-colors hover:bg-red-500/85 hover:text-white"
                    >
                      ×
                    </button>
                  </div>
                  <div className="p-2.5">
                    <input
                      type="text"
                      value={shot.title}
                      onChange={(e) =>
                        setStagedPhotos((prev) =>
                          prev.map((item) =>
                            item.id === shot.id
                              ? { ...item, title: e.target.value }
                              : item
                          )
                        )
                      }
                      maxLength={48}
                      placeholder="Photo title"
                      aria-label="Photo title"
                      className="w-full rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-ink focus:border-accent focus:outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Photographer Info */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="gallery-name"
                className="mb-1.5 block text-xs font-medium text-ink"
              >
                Your Name <span className="text-accent">*</span>
              </label>
              <input
                id="gallery-name"
                type="text"
                value={photographer}
                onChange={(e) => setPhotographer(e.target.value)}
                placeholder="e.g. Daksh Sachdev"
                maxLength={50}
                className="w-full rounded-xl border border-border bg-canvas px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted/50 focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="gallery-role"
                className="mb-1.5 block text-xs font-medium text-ink"
              >
                Year / Branch
              </label>
              <input
                id="gallery-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. 1st Year • CSE"
                maxLength={40}
                className="w-full rounded-xl border border-border bg-canvas px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted/50 focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="gallery-location"
                className="mb-1.5 block text-xs font-medium text-ink"
              >
                Location
              </label>
              <input
                id="gallery-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Moksha Ground, NSUT"
                maxLength={50}
                className="w-full rounded-xl border border-border bg-canvas px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted/50 focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="gallery-category"
                className="mb-1.5 block text-xs font-medium text-ink"
              >
                Category
              </label>
              <select
                id="gallery-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as GalleryCategory)}
                className="w-full rounded-xl border border-border bg-canvas px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
              >
                {GALLERY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {uploadError && (
            <p
              role="alert"
              className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2 text-xs text-red-300"
            >
              {uploadError}
            </p>
          )}

          {uploadSuccess && (
            <p
              role="status"
              className="rounded-xl border border-accent/40 bg-accent/10 px-3.5 py-2 text-xs text-accent"
            >
              {uploadSuccess}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3">
            {stagedPhotos.length > 0 && (
              <button
                type="button"
                onClick={() => setStagedPhotos([])}
                className="rounded-xl border border-border px-4 py-2.5 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
              >
                Clear Selected
              </button>
            )}
            <button
              type="submit"
              disabled={isCompressing}
              className="rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-canvas transition-colors hover:bg-accent-soft disabled:opacity-60"
            >
              {stagedPhotos.length > 1
                ? `Submit ${stagedPhotos.length} Photos`
                : "Submit to Gallery"}
            </button>
          </div>
        </form>
      )}

      {/* Filter & Sort Controls */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-y border-border/70 py-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveCategory("All")}
            className={`rounded-full border px-3 py-1 font-mono text-xs transition-colors ${
              activeCategory === "All"
                ? "border-accent bg-accent/15 text-accent"
                : "border-border bg-surface text-ink-muted hover:text-ink"
            }`}
          >
            All
          </button>
          {GALLERY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`rounded-full border px-3 py-1 font-mono text-xs transition-colors ${
                activeCategory === cat
                  ? "border-accent bg-accent/15 text-accent"
                  : "border-border bg-surface text-ink-muted hover:text-ink"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 rounded-full border border-border bg-surface p-1 font-mono text-xs">
          <button
            type="button"
            onClick={() => setSortBy("votes")}
            className={`rounded-full px-3 py-1 transition-colors ${
              sortBy === "votes"
                ? "bg-surface-elevated text-ink"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            Most Voted
          </button>
          <button
            type="button"
            onClick={() => setSortBy("newest")}
            className={`rounded-full px-3 py-1 transition-colors ${
              sortBy === "newest"
                ? "bg-surface-elevated text-ink"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            Newest
          </button>
        </div>
      </div>

      {/* Gallery Grid */}
      {visibleEntries.length === 0 ? (
        <div className="flex min-h-[240px] flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/40 p-8 text-center">
          <p className="font-serif text-2xl text-ink">
            No entries in {activeCategory} yet
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            Click &ldquo;Submit Photos&rdquo; to enter the first shot in this
            category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleEntries.map((entry) => {
            const isVoted = votedIds.includes(entry.id);
            const isWinner = selectedWinnerId === entry.id;
            const isDataUrl = entry.imageUrl.startsWith("data:");

            return (
              <article
                key={entry.id}
                className={`group flex flex-col overflow-hidden rounded-2xl border bg-surface transition-all ${
                  isWinner
                    ? "border-accent ring-1 ring-accent/40"
                    : "border-border hover:border-ink-muted/40"
                }`}
              >
                <div
                  onClick={() => setLightboxEntry(entry)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setLightboxEntry(entry);
                    }
                  }}
                  aria-label={`Inspect ${entry.title}`}
                  className="relative aspect-[16/10] w-full cursor-zoom-in overflow-hidden bg-surface-elevated"
                >
                  {isDataUrl ? (
                    <img
                      src={entry.imageUrl}
                      alt={entry.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <Image
                      src={entry.imageUrl}
                      alt={entry.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  )}
                  <span className="absolute left-3 top-3 rounded-md border border-white/15 bg-black/65 px-2 py-0.5 font-mono text-[10px] text-ink backdrop-blur-sm">
                    {entry.category}
                  </span>
                  {isWinner && (
                    <span className="absolute right-3 top-3 rounded-md bg-accent px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-canvas shadow-sm">
                      Tomorrow&apos;s Pick
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <h3 className="font-serif text-2xl text-ink">
                      {entry.title}
                    </h3>
                    <p className="mt-1 font-mono text-[11px] text-ink-muted">
                      {entry.photographer} • {entry.role}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-[10px] text-ink-muted/80">
                      {entry.location} • {entry.submittedAt}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
                    <button
                      type="button"
                      onClick={() => handleToggleVote(entry.id)}
                      aria-pressed={isVoted}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-xs transition-colors ${
                        isVoted
                          ? "border-accent/60 bg-accent/15 text-accent"
                          : "border-border bg-canvas text-ink-muted hover:text-ink"
                      }`}
                    >
                      <svg
                        className="h-3.5 w-3.5"
                        viewBox="0 0 24 24"
                        fill={isVoted ? "currentColor" : "none"}
                        stroke="currentColor"
                        strokeWidth="2"
                        aria-hidden="true"
                      >
                        <path d="M12 19V5" />
                        <polyline points="5 12 12 5 19 12" />
                      </svg>
                      {entry.votes}
                    </button>

                    <div className="flex items-center gap-2">
                      {societyMode && (
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedWinnerId(isWinner ? null : entry.id)
                          }
                          className={`rounded-lg border px-2.5 py-1.5 font-mono text-[11px] transition-colors ${
                            isWinner
                              ? "border-accent bg-accent text-canvas font-medium"
                              : "border-accent/50 bg-accent/10 text-accent hover:bg-accent/20"
                          }`}
                        >
                          {isWinner ? "Selected ✓" : "Pick for Tomorrow"}
                        </button>
                      )}

                      {entry.isUserSubmitted && (
                        <button
                          type="button"
                          onClick={() => handleDeleteEntry(entry.id)}
                          className="font-mono text-[11px] text-ink-muted transition-colors hover:text-red-400"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Gallery Lightbox */}
      {lightboxEntry && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Full view of ${lightboxEntry.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onClick={() => setLightboxEntry(null)}
        >
          <div
            className="relative max-h-[92vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <p className="truncate font-serif text-xl text-ink sm:text-2xl">
                  {lightboxEntry.title}
                </p>
                <p className="truncate font-mono text-[11px] text-ink-muted">
                  by {lightboxEntry.photographer} ({lightboxEntry.role}) •{" "}
                  {lightboxEntry.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxEntry(null)}
                className="rounded-lg border border-border bg-surface-elevated px-3 py-1.5 font-mono text-xs text-ink transition-colors hover:border-accent hover:text-accent"
              >
                ESC
              </button>
            </div>
            <div className="flex max-h-[75vh] items-center justify-center bg-black">
              <img
                src={lightboxEntry.imageUrl}
                alt={lightboxEntry.title}
                className="max-h-[75vh] w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
