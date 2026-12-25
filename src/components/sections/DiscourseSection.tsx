"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, X } from "lucide-react";
import {
  discourseEntries as defaultDiscourseEntries,
  type DiscourseCategory,
} from "@/data/discourse";
import type { DiscoursePostItem } from "@/lib/content";
import {
  EDITORIAL_EASE,
  Reveal,
  SectionHeader,
} from "@/components/motion/primitives";

const categories: ("All" | DiscourseCategory)[] = [
  "All",
  "Engineering",
  "FDE",
  "AI Systems",
  "Product",
];

function DiscourseReaderSheet({
  entry,
  onClose,
  onPrev,
  onNext,
}: {
  entry: DiscoursePostItem | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  React.useEffect(() => {
    if (!entry) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector('[data-command-palette="open"]')) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        onPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        onNext();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [entry, onClose, onPrev, onNext]);

  return (
    <AnimatePresence>
      {entry ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={entry.title}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
            className="w-full max-w-xl h-full bg-canvas border-l border-hairline-strong flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="px-5 sm:px-7 py-4 border-b border-hairline bg-surface flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-3 font-mono text-xs">
                <span className="text-accent tabular-nums">{entry.index}</span>
                <span className="text-ink-muted uppercase tracking-[0.12em]">
                  {entry.category}
                </span>
                <span className="text-ink-muted">· {entry.readTime}</span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onPrev}
                  className="h-8 w-8 border border-hairline hover:border-accent hover:text-accent flex items-center justify-center rounded-[2px] text-ink-secondary transition-colors cursor-pointer"
                  aria-label="Previous note"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  className="h-8 w-8 border border-hairline hover:border-accent hover:text-accent flex items-center justify-center rounded-[2px] text-ink-secondary transition-colors cursor-pointer"
                  aria-label="Next note"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="ml-1 h-8 w-8 border border-hairline-strong hover:border-ink flex items-center justify-center rounded-[2px] text-ink transition-colors cursor-pointer"
                  aria-label="Close reading sheet"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-8">
              <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                Clinton Unegbu · {entry.date}
              </div>

              <h2 className="mt-3 text-2xl sm:text-3xl font-medium tracking-[-0.03em] leading-[1.12] text-ink">
                {entry.title}
              </h2>

              {entry.coverImageUrl ? (
                <div className="mt-5 border border-hairline rounded-[2px] overflow-hidden bg-surface">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={entry.coverImageUrl}
                    alt={entry.title}
                    className="w-full max-h-[300px] object-cover"
                  />
                </div>
              ) : null}

              <p className="mt-4 font-serif italic text-lg leading-relaxed text-ink-secondary border-l-2 border-accent pl-4">
                {entry.excerpt}
              </p>

              <div className="mt-7">
                {entry.contentHtml ? (
                  <div
                    className="discourse-prose"
                    dangerouslySetInnerHTML={{ __html: entry.contentHtml }}
                  />
                ) : (
                  <div className="space-y-5">
                    {entry.body.map((paragraph) => (
                      <p
                        key={paragraph.slice(0, 28)}
                        className="text-[15px] sm:text-base leading-[1.8] text-ink-secondary"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                )}
              </div>

              {entry.externalLink ? (
                <div className="mt-8 pt-6 border-t border-hairline">
                  <a
                    href={entry.externalLink.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.12em] text-accent hover:underline"
                  >
                    <span>{entry.externalLink.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              ) : null}
            </div>

            <div className="px-5 sm:px-7 py-3.5 border-t border-hairline bg-surface font-mono text-[11px] text-ink-muted flex items-center justify-between">
              <span>Use ← → to browse notes</span>
              <span>ESC to close</span>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export function DiscourseSection({
  entries = defaultDiscourseEntries,
}: {
  entries?: DiscoursePostItem[];
}) {
  const [selectedCategory, setSelectedCategory] =
    React.useState<"All" | DiscourseCategory>("All");
  const [openSlug, setOpenSlug] = React.useState<string | null>(null);

  const visibleEntries =
    selectedCategory === "All"
      ? entries
      : entries.filter((entry) => entry.category === selectedCategory);

  const openEntry = openSlug
    ? entries.find((e) => e.slug === openSlug) ?? null
    : null;

  const handlePrev = React.useCallback(() => {
    const pool = visibleEntries.length > 0 ? visibleEntries : entries;
    if (pool.length === 0) return;
    const idx = pool.findIndex((e) => e.slug === openSlug);
    const prev = idx < 0 ? pool[0] : pool[(idx - 1 + pool.length) % pool.length];
    setOpenSlug(prev.slug);
  }, [visibleEntries, entries, openSlug]);

  const handleNext = React.useCallback(() => {
    const pool = visibleEntries.length > 0 ? visibleEntries : entries;
    if (pool.length === 0) return;
    const idx = pool.findIndex((e) => e.slug === openSlug);
    const next = idx < 0 ? pool[0] : pool[(idx + 1) % pool.length];
    setOpenSlug(next.slug);
  }, [visibleEntries, entries, openSlug]);

  return (
    <section
      id="discourse"
      aria-labelledby="discourse-heading"
      className="section-rule py-20 md:py-28 scroll-mt-16"
    >
      <div className="atelier-container">
        <div id="discourse-heading">
          <SectionHeader
            index="03"
            eyebrow="Discourse"
            title={
              <>
                Notes, ideas &amp;{" "}
                <span className="font-serif italic font-normal text-ink-secondary">
                  conversations in progress.
                </span>
              </>
            }
            description="Short essays and technical opinions from shipping software, working alongside partner teams, and testing applied AI ideas."
          />
        </div>

        {/* Category Filter Strip */}
        <Reveal
          delay={0.05}
          className="mt-10 flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-hairline"
        >
          <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
            <BookOpen className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>{visibleEntries.length} published notes · Click to read</span>
          </span>

          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filter discourse notes"
          >
            {categories.map((cat) => {
              const active = cat === selectedCategory;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  aria-pressed={active}
                  className={`px-3 py-1 font-mono text-[11px] uppercase tracking-[0.12em] rounded-[2px] border transition-colors cursor-pointer ${
                    active
                      ? "border-accent bg-accent-soft text-accent"
                      : "border-hairline bg-surface text-ink-muted hover:text-ink hover:border-hairline-strong"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Clean Editorial Discourse List */}
        <div className="divide-y divide-hairline border-b border-hairline">
          {visibleEntries.length === 0 ? (
            <div className="py-12 text-center font-mono text-xs uppercase tracking-[0.14em] text-ink-muted">
              No published notes in this category yet.
            </div>
          ) : (
            visibleEntries.map((entry, idx) => (
              <Reveal key={entry.slug} delay={idx * 0.04}>
                <button
                  type="button"
                  onClick={() => setOpenSlug(entry.slug)}
                  className="group w-full py-6 px-3 sm:px-4 text-left hover:bg-surface/65 transition-colors cursor-pointer grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-start"
                >
                  <div className="md:col-span-2 flex items-center md:flex-col md:items-start gap-3 md:gap-1 font-mono text-xs">
                    <span className="text-accent tabular-nums">{entry.index}</span>
                    <span className="text-[11px] text-ink-muted">
                      {entry.date} · {entry.readTime}
                    </span>
                  </div>

                  <div className="md:col-span-8">
                    <h3 className="text-lg sm:text-xl font-medium tracking-[-0.02em] text-ink group-hover:text-accent transition-colors">
                      {entry.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-secondary max-w-2xl">
                      {entry.excerpt}
                    </p>
                  </div>

                  <div className="md:col-span-2 flex items-center md:justify-end gap-3 font-mono text-[11px]">
                    <span className="px-2 py-0.5 border border-hairline text-ink-muted rounded-[2px]">
                      {entry.category}
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 text-ink-muted group-hover:text-accent transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              </Reveal>
            ))
          )}
        </div>
      </div>

      <DiscourseReaderSheet
        entry={openEntry}
        onClose={() => setOpenSlug(null)}
        onPrev={handlePrev}
        onNext={handleNext}
      />
    </section>
  );
}
