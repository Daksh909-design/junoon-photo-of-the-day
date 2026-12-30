"use client";

import React, { useEffect, useMemo, useState } from "react";
import { FEEDBACK_TAGS, INITIAL_FEEDBACK } from "@/data/photos";
import { FeedbackItem, FeedbackTag, PhotoEntry } from "@/types/photography";

const STORAGE_KEY = "junoon_potd_feedback_v1";
const LIKES_STORAGE_KEY = "junoon_potd_likes_v1";
const MAX_COMMENT_LENGTH = 400;

interface FeedbackSectionProps {
  photo: PhotoEntry;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function FeedbackSection({ photo }: FeedbackSectionProps) {
  const [feedbackList, setFeedbackList] =
    useState<FeedbackItem[]>(INITIAL_FEEDBACK);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  // Form state
  const [author, setAuthor] = useState("");
  const [role, setRole] = useState("");
  const [rating, setRating] = useState<number>(5);
  const [selectedTag, setSelectedTag] = useState<FeedbackTag>("Composition");
  const [comment, setComment] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Load persisted visitor feedback & likes safely after mount
  useEffect(() => {
    try {
      const savedFeedback = window.localStorage.getItem(STORAGE_KEY);
      if (savedFeedback) {
        const parsed = JSON.parse(savedFeedback) as FeedbackItem[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setFeedbackList(parsed);
        }
      }

      const savedLikes = window.localStorage.getItem(LIKES_STORAGE_KEY);
      if (savedLikes) {
        const parsedLikes = JSON.parse(savedLikes) as string[];
        if (Array.isArray(parsedLikes)) {
          setLikedIds(parsedLikes);
        }
      }
    } catch {
      // Ignore storage read errors in restricted browsers
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(feedbackList));
    } catch {
      // Ignore storage write errors
    }
  }, [feedbackList, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify(likedIds));
    } catch {
      // Ignore storage write errors
    }
  }, [likedIds, isHydrated]);

  // Clear stale confirmation/error banners when switching editions
  useEffect(() => {
    setSuccessMessage(null);
    setErrorMessage(null);
  }, [photo.id]);

  const photoFeedback = useMemo(
    () => feedbackList.filter((item) => item.photoId === photo.id),
    [feedbackList, photo.id]
  );

  const averageRating = useMemo(() => {
    if (photoFeedback.length === 0) return "—";
    const total = photoFeedback.reduce((sum, item) => sum + item.rating, 0);
    return (total / photoFeedback.length).toFixed(1);
  }, [photoFeedback]);

  const hasDraft = author.length > 0 || role.length > 0 || comment.length > 0;

  const handleClearForm = () => {
    setAuthor("");
    setRole("");
    setComment("");
    setRating(5);
    setSelectedTag("Composition");
    setErrorMessage(null);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedAuthor = author.trim();
    const trimmedComment = comment.trim();

    if (trimmedAuthor.length < 2) {
      setErrorMessage("Please enter your name (at least 2 characters).");
      return;
    }

    if (trimmedComment.length < 8) {
      setErrorMessage(
        "Please share a slightly longer note (at least 8 characters)."
      );
      return;
    }

    const newItem: FeedbackItem = {
      id: `user-${Date.now()}`,
      photoId: photo.id,
      author: trimmedAuthor,
      role: role.trim() || "Visitor",
      rating,
      tag: selectedTag,
      comment: trimmedComment,
      createdAt: "Just now",
      isUserSubmitted: true,
    };

    setFeedbackList((prev) => [newItem, ...prev]);
    handleClearForm();
    setSuccessMessage(
      `Feedback posted for Edition #${photo.editionNumber} — "${photo.title}".`
    );
  };

  const handleDelete = (id: string) => {
    setFeedbackList((prev) => prev.filter((item) => item.id !== id));
    setLikedIds((prev) => prev.filter((likedId) => likedId !== id));
  };

  const handleToggleLike = (id: string) => {
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <section
      id="feedback"
      className="mx-auto max-w-6xl border-t border-border/80 px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
            Visitor Reflections • Edition #{photo.editionNumber}
          </p>
          <h2 className="mt-2 font-serif text-3xl text-ink sm:text-4xl">
            Share Feedback on{" "}
            <span className="italic text-accent">{photo.title}</span>
          </h2>
        </div>

        <div className="flex items-center gap-3 self-start rounded-xl border border-border bg-surface px-4 py-2.5 sm:self-auto">
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted">
              Avg Rating
            </span>
            <span className="font-mono text-sm font-semibold text-ink">
              {averageRating} / 5.0
            </span>
          </div>
          <div className="h-7 w-px bg-border" />
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted">
              Notes
            </span>
            <span className="font-mono text-sm font-semibold text-ink">
              {photoFeedback.length}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Feedback Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 rounded-2xl border border-border bg-surface p-5 sm:p-6 lg:col-span-5"
        >
          <div className="flex items-center justify-between border-b border-border/70 pb-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
              Leave a Note
            </span>
            {hasDraft && (
              <button
                type="button"
                onClick={handleClearForm}
                className="font-mono text-[11px] text-ink-muted transition-colors hover:text-ink"
              >
                Clear
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <div>
              <label
                htmlFor="visitor-name"
                className="mb-1.5 block text-xs font-medium text-ink"
              >
                Your Name <span className="text-accent">*</span>
              </label>
              <input
                id="visitor-name"
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="e.g. Aarav Sharma"
                maxLength={60}
                className="w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/50 focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="visitor-role"
                className="mb-1.5 block text-xs font-medium text-ink"
              >
                Year / Branch{" "}
                <span className="font-normal text-ink-muted">(Optional)</span>
              </label>
              <input
                id="visitor-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. 1st Year • CSE"
                maxLength={40}
                className="w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/50 focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          {/* Focus Aspect */}
          <div>
            <span className="mb-2 block text-xs font-medium text-ink">
              What stood out most?
            </span>
            <div className="flex flex-wrap gap-2">
              {FEEDBACK_TAGS.map((tag) => {
                const active = selectedTag === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setSelectedTag(tag)}
                    className={`rounded-full border px-3 py-1 font-mono text-xs transition-colors ${
                      active
                        ? "border-accent bg-accent/15 text-accent"
                        : "border-border bg-canvas text-ink-muted hover:border-ink-muted/50 hover:text-ink"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Rating Selector */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-medium text-ink">
                Frame Rating
              </span>
              <span className="font-mono text-xs text-accent">
                {rating} / 5
              </span>
            </div>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((value) => {
                const filled = value <= rating;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    aria-label={`Rate ${value} out of 5`}
                    className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                      filled
                        ? "border-accent/60 bg-accent/15 text-accent"
                        : "border-border bg-canvas text-ink-muted hover:text-ink"
                    }`}
                  >
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill={filled ? "currentColor" : "none"}
                      stroke="currentColor"
                      strokeWidth="1.75"
                      aria-hidden="true"
                    >
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                    </svg>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Comment Textarea */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="visitor-comment"
                className="text-xs font-medium text-ink"
              >
                Your Thoughts <span className="text-accent">*</span>
              </label>
              <span
                className={`font-mono text-[11px] ${
                  comment.length >= 350 ? "text-amber-400" : "text-ink-muted"
                }`}
              >
                {comment.length}/{MAX_COMMENT_LENGTH}
              </span>
            </div>
            <textarea
              id="visitor-comment"
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              maxLength={MAX_COMMENT_LENGTH}
              placeholder={`Share your critique or thoughts on "${photo.title}"...`}
              className="w-full resize-none rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-sm leading-relaxed text-ink placeholder:text-ink-muted/50 focus:border-accent focus:outline-none"
            />
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2 text-xs text-red-300"
            >
              {errorMessage}
            </p>
          )}

          {successMessage && (
            <p
              role="status"
              className="rounded-xl border border-accent/40 bg-accent/10 px-3.5 py-2 text-xs text-accent"
            >
              {successMessage}
            </p>
          )}

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-canvas transition-colors hover:bg-accent-soft focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-surface"
          >
            Post Feedback
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </button>
        </form>

        {/* Feedback Feed */}
        <div
          key={`feed-${photo.id}`}
          className="animate-fade-in space-y-4 lg:col-span-7"
        >
          {photoFeedback.length === 0 ? (
            <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/40 p-8 text-center">
              <p className="font-serif text-2xl text-ink">
                No reflections yet
              </p>
              <p className="mt-1 max-w-sm text-sm text-ink-muted">
                Be the first visitor to share what you notice about the framing,
                mood, or lighting in this shot.
              </p>
            </div>
          ) : (
            photoFeedback.map((item) => {
              const isLiked = likedIds.includes(item.id);
              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-border/80"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-surface-elevated font-mono text-xs font-semibold text-accent">
                        {getInitials(item.author)}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-ink">
                            {item.author}
                          </h3>
                          <span className="rounded-md border border-border bg-canvas px-2 py-0.5 font-mono text-[10px] text-ink-muted">
                            {item.tag}
                          </span>
                        </div>
                        <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
                          {item.role} • {item.createdAt}
                        </p>
                      </div>
                    </div>

                    <div
                      className="flex items-center gap-0.5 text-accent"
                      aria-label={`Rated ${item.rating} out of 5`}
                    >
                      {Array.from({ length: 5 }).map((_, starIdx) => (
                        <svg
                          key={starIdx}
                          className={`h-3.5 w-3.5 ${
                            starIdx < item.rating
                              ? "text-accent"
                              : "text-border"
                          }`}
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                        </svg>
                      ))}
                    </div>
                  </div>

                  <p className="mt-3.5 text-sm leading-relaxed text-ink/90">
                    {item.comment}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3">
                    <button
                      type="button"
                      onClick={() => handleToggleLike(item.id)}
                      aria-pressed={isLiked}
                      className={`inline-flex items-center gap-1.5 font-mono text-[11px] transition-colors ${
                        isLiked
                          ? "text-accent"
                          : "text-ink-muted hover:text-ink"
                      }`}
                    >
                      <svg
                        className="h-3.5 w-3.5"
                        viewBox="0 0 24 24"
                        fill={isLiked ? "currentColor" : "none"}
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                      </svg>
                      {isLiked ? "Helpful (1)" : "Helpful"}
                    </button>

                    {item.isUserSubmitted && (
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="font-mono text-[11px] text-ink-muted transition-colors hover:text-red-400"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
