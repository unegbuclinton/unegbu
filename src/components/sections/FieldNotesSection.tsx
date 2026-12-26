"use client";

import * as React from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Loader2,
  MapPin,
  PlayCircle,
  X,
} from "lucide-react";
import { moments as defaultMoments, type MomentEntry } from "@/data/moments";
import type { StoryMomentItem } from "@/lib/content";
import { cn } from "@/lib/utils";
import { youTubeEmbedUrl } from "@/lib/youtube";
import { VideoThumbnail } from "@/components/story/VideoThumbnail";
import {
  EDITORIAL_EASE,
  Reveal,
  SectionHeader,
} from "@/components/motion/primitives";

export function FieldNotesSection({
  items = defaultMoments,
}: {
  items?: StoryMomentItem[];
}) {
  const [selected, setSelected] = React.useState<MomentEntry | null>(null);

  const handlePrev = React.useCallback(() => {
    if (!selected || items.length < 2) return;
    const idx = items.findIndex((m) => m.id === selected.id);
    if (idx < 0) return;
    setSelected(items[(idx - 1 + items.length) % items.length]);
  }, [selected, items]);

  const handleNext = React.useCallback(() => {
    if (!selected || items.length < 2) return;
    const idx = items.findIndex((m) => m.id === selected.id);
    if (idx < 0) return;
    setSelected(items[(idx + 1) % items.length]);
  }, [selected, items]);

  React.useEffect(() => {
    if (!selected) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector('[data-command-palette="open"]')) return;
      if (e.key === "Escape") {
        setSelected(null);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNext();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selected, handlePrev, handleNext]);

  return (
    <section
      id="story"
      aria-labelledby="story-heading"
      className="section-rule py-20 md:py-28 scroll-mt-16"
    >
      <div className="atelier-container">
        <div id="story-heading">
          <SectionHeader
            index="04"
            eyebrow="Story & Moments"
            title={
              <>
                Behind the{" "}
                <span className="font-serif italic font-normal text-ink-secondary">
                  commits and diagrams.
                </span>
              </>
            }
            description="Snapshots from shipping with the team, work events, late builds in Lagos, and time away from the screen."
          />
        </div>

        {/* 4-Frame Editorial Contact Sheet */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {items.map((moment, idx) => (
            <Reveal key={moment.id} delay={idx * 0.05}>
              <button
                type="button"
                onClick={() => setSelected(moment)}
                aria-label={moment.video ? `Play video: ${moment.title}` : undefined}
                className="group w-full text-left border border-hairline bg-surface hover:border-accent/60 rounded-[2px] overflow-hidden transition-colors cursor-pointer flex flex-col h-full"
              >
                {/* Media Frame */}
                <div className="relative aspect-[4/3] w-full bg-drafting-grid border-b border-hairline overflow-hidden">
                  {moment.video ? (
                    <>
                      <VideoThumbnail
                        youtubeId={moment.video.youtubeId}
                        orientation={moment.video.orientation}
                        coverUrl={moment.imageSrc}
                        alt={moment.title}
                        imageClassName="grayscale group-hover:grayscale-0 transition-[filter] duration-500"
                      />
                      <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-1.5 py-0.5 bg-black/60 text-white font-mono text-[9px] uppercase tracking-[0.14em] rounded-[2px]">
                        <PlayCircle className="h-3 w-3" aria-hidden="true" />
                        Video
                      </span>
                    </>
                  ) : moment.imageSrc ? (
                    <Image
                      src={moment.imageSrc}
                      alt={moment.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover grayscale group-hover:grayscale-0 group-hover:scale-[1.03] transition-all duration-500"
                    />
                  ) : (
                    /* Refined darkroom contact-sheet slot until Clinton drops in real photos */
                    <div className="absolute inset-0 p-4 flex flex-col justify-between bg-gradient-to-br from-surface via-canvas/70 to-surface-elevated">
                      <div className="flex items-center justify-between font-mono text-[10px] text-ink-muted">
                        <span className="text-accent tabular-nums">
                          FRAME {moment.frame}
                        </span>
                        <Camera
                          className="h-3.5 w-3.5 text-ink-muted group-hover:text-accent transition-colors"
                          aria-hidden="true"
                        />
                      </div>

                      <div className="my-auto flex flex-col items-center justify-center text-center gap-1.5">
                        <div className="h-8 w-8 border border-dashed border-hairline-strong rounded-[2px] flex items-center justify-center font-mono text-[10px] text-ink-muted group-hover:border-accent group-hover:text-accent transition-colors">
                          +
                        </div>
                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                          Visual Archive
                        </span>
                      </div>

                      <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.12em] text-ink-muted">
                        <span>{moment.tag}</span>
                        <span>{moment.date}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Caption Body */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.13em] text-accent">
                      <span>{moment.tag}</span>
                      <span className="text-ink-muted tabular-nums">
                        {moment.date}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-base font-medium tracking-[-0.015em] text-ink group-hover:text-accent transition-colors">
                      {moment.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                      {moment.caption}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-hairline flex items-center gap-1.5 font-mono text-[10px] text-ink-muted">
                    <MapPin className="h-3 w-3 text-accent/80" aria-hidden="true" />
                    <span>{moment.location}</span>
                  </div>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selected ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-xs p-3 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setSelected(null);
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.98 }}
              transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
              className={cn(
                "w-full border border-hairline-strong bg-surface rounded-[2px] overflow-hidden max-h-[94vh] flex flex-col shadow-2xl",
                selected.video || selected.imageSrc
                  ? "max-w-4xl"
                  : "max-w-2xl"
              )}
            >
              <div className="px-5 py-3.5 border-b border-hairline bg-canvas/80 flex items-center justify-between gap-4 shrink-0">
                <span className="font-mono text-xs uppercase tracking-[0.14em] text-accent">
                  Frame {selected.frame} · {selected.tag}
                </span>
                <div className="flex items-center gap-1.5">
                  {items.length > 1 ? (
                    <>
                      <button
                        type="button"
                        onClick={handlePrev}
                        className="h-8 w-8 border border-hairline hover:border-accent hover:text-accent flex items-center justify-center rounded-[2px] text-ink-secondary transition-colors cursor-pointer"
                        aria-label="Previous moment"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNext}
                        className="h-8 w-8 border border-hairline hover:border-accent hover:text-accent flex items-center justify-center rounded-[2px] text-ink-secondary transition-colors cursor-pointer"
                        aria-label="Next moment"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="ml-1 h-8 w-8 border border-hairline-strong hover:border-ink flex items-center justify-center rounded-[2px] text-ink transition-colors cursor-pointer"
                    aria-label="Close moment view"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div
                className={cn(
                  "overflow-y-auto",
                  selected.video?.orientation === "portrait" &&
                    "md:flex md:items-stretch"
                )}
              >
                <LightboxMedia key={selected.id} moment={selected} />

                <div className="p-5 sm:p-6 md:flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="text-lg sm:text-xl font-medium tracking-[-0.02em] text-ink">
                      {selected.title}
                    </h3>
                    <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-ink-secondary">
                      {selected.caption}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-hairline flex items-center justify-between gap-3 font-mono text-[11px] text-ink-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin
                        className="h-3.5 w-3.5 text-accent/80"
                        aria-hidden="true"
                      />
                      <span>
                        {selected.location} · {selected.date}
                      </span>
                    </span>
                    <span className="hidden sm:inline">ESC to close</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}

function MediaLoadingOverlay({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="absolute inset-0 z-10 bg-canvas/90 bg-drafting-grid flex flex-col items-center justify-center gap-3"
    >
      <Loader2
        className="h-5 w-5 text-accent animate-spin"
        aria-hidden="true"
      />
      <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
        {label}
      </span>
    </div>
  );
}

/**
 * Video moments play in place (iframe only mounts once the lightbox opens, so
 * the homepage never loads YouTube's player until someone asks for it).
 * Portrait video sits beside the caption on desktop and is height-capped so a
 * 9:16 frame never overflows the viewport.
 */
function LightboxMedia({ moment }: { moment: MomentEntry }) {
  const { video } = moment;
  const [loaded, setLoaded] = React.useState(false);
  const [failed, setFailed] = React.useState(false);

  if (video) {
    const portrait = video.orientation === "portrait";
    return (
      <div
        className={cn(
          "bg-black border-b border-hairline",
          portrait && "flex justify-center md:border-b-0 md:border-r"
        )}
      >
        <div
          className={cn(
            "relative overflow-hidden",
            portrait
              ? "aspect-[9/16] h-[min(66vh,620px)] md:h-[min(80vh,680px)] max-w-full"
              : "aspect-video w-full"
          )}
        >
          {!loaded ? <MediaLoadingOverlay label="Loading video..." /> : null}
          <iframe
            key={video.youtubeId}
            src={youTubeEmbedUrl(video.youtubeId, video.start)}
            title={moment.title}
            onLoad={() => setLoaded(true)}
            className={cn(
              "absolute inset-0 h-full w-full transition-opacity duration-300",
              loaded ? "opacity-100" : "opacity-0"
            )}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative w-full border-b border-hairline flex items-center justify-center overflow-hidden",
        moment.imageSrc
          ? "h-[min(64vh,600px)] bg-[#050506]"
          : "aspect-[16/9] bg-drafting-grid"
      )}
    >
      {moment.imageSrc ? (
        failed ? (
          <div className="px-6 text-center space-y-2">
            <div className="font-mono text-xs uppercase tracking-[0.14em] text-accent">
              Unable to load photo
            </div>
            <p className="font-mono text-[11px] text-ink-muted">
              Check your connection or try reopening this frame.
            </p>
          </div>
        ) : (
          <>
            {!loaded ? <MediaLoadingOverlay label="Loading media..." /> : null}
            <Image
              src={moment.imageSrc}
              alt={moment.title}
              fill
              priority
              sizes="(max-width: 768px) 95vw, 896px"
              onLoad={() => setLoaded(true)}
              onError={() => {
                setLoaded(true);
                setFailed(true);
              }}
              className={cn(
                "object-contain transition-opacity duration-300",
                loaded ? "opacity-100" : "opacity-0"
              )}
            />
          </>
        )
      ) : (
        <div className="px-6 text-center space-y-2">
          <div className="font-mono text-xs uppercase tracking-[0.14em] text-ink">
            Frame {moment.frame} · {moment.location}
          </div>
          <p className="font-mono text-[11px] text-ink-muted">
            Visual archive entry — photography coming soon.
          </p>
        </div>
      )}
    </div>
  );
}
