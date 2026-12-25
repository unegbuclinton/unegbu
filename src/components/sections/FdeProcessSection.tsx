"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { Pause, Zap } from "lucide-react";
import { fdeStages, fdeThreads } from "@/data/fde-process";
import { craftDisciplines } from "@/data/capabilities";
import {
  EDITORIAL_EASE,
  Reveal,
  SectionHeader,
} from "@/components/motion/primitives";

type InspectionTarget =
  | { kind: "stage"; index: number }
  | { kind: "thread"; index: number };

// Build smooth orthogonal/stepped SVG segment path between two stages
function buildSegmentPath(x1: number, y1: number, x2: number, y2: number) {
  const midX = Math.round((x1 + x2) / 2);
  const r = 10;
  const dirY = y2 > y1 ? 1 : -1;
  return [
    `M ${x1} ${y1}`,
    `L ${midX - r} ${y1}`,
    `Q ${midX} ${y1} ${midX} ${y1 + dirY * r}`,
    `L ${midX} ${y2 - dirY * r}`,
    `Q ${midX} ${y2} ${midX + r} ${y2}`,
    `L ${x2} ${y2}`,
  ].join(" ");
}

const SEGMENT_PATHS = fdeThreads.map((thread) => {
  const from = fdeStages.find((s) => s.id === thread.from)!;
  const to = fdeStages.find((s) => s.id === thread.to)!;
  return {
    id: thread.id,
    d: buildSegmentPath(from.x, from.y, to.x, to.y),
    midX: (from.x + to.x) / 2,
    midY: (from.y + to.y) / 2,
  };
});

// Single continuous path across all 6 stages for the traveling lightning current
const FULL_FLOW_PATH = SEGMENT_PATHS.map((seg, idx) =>
  idx === 0 ? seg.d : seg.d.replace(/^M\s+[\d.]+\s+[\d.]+\s*/, "")
).join(" ");

export function FdeProcessSection() {
  const prefersReducedMotion = useReducedMotion();
  const uid = React.useId().replaceAll(":", "");
  const glowFilterId = `fde-lightning-glow-${uid}`;

  const [isStreaming, setIsStreaming] = React.useState(true);
  const [isVisible, setIsVisible] = React.useState(false);
  const [progress, setProgress] = React.useState(0.04);
  const [hoveredTarget, setHoveredTarget] =
    React.useState<InspectionTarget | null>(null);
  const [lockedTarget, setLockedTarget] =
    React.useState<InspectionTarget | null>(null);
  const [sparkPoint, setSparkPoint] = React.useState({
    x: fdeStages[0].x,
    y: fdeStages[0].y,
  });
  const [pathLength, setPathLength] = React.useState(1600);

  const diagramRef = React.useRef<HTMLDivElement | null>(null);
  const pathRef = React.useRef<SVGPathElement | null>(null);

  React.useEffect(() => {
    const el = diagramRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    if (!pathRef.current) return;
    try {
      const len = pathRef.current.getTotalLength();
      if (Number.isFinite(len) && len > 0) setPathLength(len);
    } catch {
      // Hidden on < lg viewport
    }
  }, [isVisible]);

  // Continuous live lightning pulse (paused off-screen, on hidden tab, or when hovered/locked)
  React.useEffect(() => {
    if (
      !isStreaming ||
      prefersReducedMotion ||
      !isVisible ||
      hoveredTarget ||
      lockedTarget
    ) {
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();
    const CYCLE_MS = 9600;

    const tick = (now: number) => {
      if (!document.hidden) {
        const dt = Math.min(100, Math.max(0, now - lastTime));
        setProgress((prev) => (prev + dt / CYCLE_MS) % 1);
      }
      lastTime = now;
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isStreaming, prefersReducedMotion, isVisible, hoveredTarget, lockedTarget]);

  React.useEffect(() => {
    if (!pathRef.current) return;
    try {
      const len = pathRef.current.getTotalLength();
      if (!Number.isFinite(len) || len <= 0) return;
      const pt = pathRef.current.getPointAtLength(
        Math.max(0, Math.min(1, progress)) * len
      );
      setSparkPoint({ x: pt.x, y: pt.y });
    } catch {
      // Hidden on < lg viewport
    }
  }, [progress]);

  // Auto-derived stage from live lightning position
  const autoStageIndex = React.useMemo(() => {
    for (let i = fdeStages.length - 1; i >= 0; i--) {
      if (progress >= fdeStages[i].hitAt - 0.03) return i;
    }
    return 0;
  }, [progress]);

  const activeTarget: InspectionTarget = hoveredTarget ??
    lockedTarget ?? { kind: "stage", index: autoStageIndex };

  const activeStage =
    activeTarget.kind === "stage" ? fdeStages[activeTarget.index] : null;
  const activeThread =
    activeTarget.kind === "thread" ? fdeThreads[activeTarget.index] : null;

  const activeThreadEndpoints = activeThread
    ? {
        from: fdeStages.find((s) => s.id === activeThread.from)!,
        to: fdeStages.find((s) => s.id === activeThread.to)!,
      }
    : null;

  const beamLength = Math.max(95, pathLength * 0.13);
  const beamDashOffset = -(progress * pathLength) + beamLength * 0.2;

  const handleToggleStream = () => {
    if (lockedTarget || !isStreaming) {
      setLockedTarget(null);
      setIsStreaming(true);
    } else {
      setIsStreaming(false);
    }
  };

  return (
    <section
      id="approach"
      aria-labelledby="approach-heading"
      className="section-rule py-20 md:py-28 scroll-mt-16"
    >
      <div className="atelier-container">
        <div id="approach-heading">
          <SectionHeader
            index="02"
            eyebrow="Approach & Craft"
            title={
              <>
                How I move a problem{" "}
                <span className="font-serif italic font-normal text-ink-secondary">
                  from discovery to adoption.
                </span>
              </>
            }
            description="I work closely with teams to understand their challenges, identify the right solutions, and turn them into working software."
          />
        </div>

        {/* Interactive Left-to-Right Staggered Flow Diagram */}
        <Reveal delay={0.06} className="mt-12">
          <div
            ref={diagramRef}
            className="border border-hairline bg-surface rounded-[2px] overflow-hidden"
          >
            {/* Top Toolbar */}
            <div className="px-4 sm:px-6 py-3 border-b border-hairline bg-canvas/65 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                <span>Forward Deployed Loop · 01 → 06</span>
              </div>

              <div className="flex items-center gap-3">
                <span className="hidden md:inline font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                  Hover boxes or connecting threads
                </span>
                {!prefersReducedMotion ? (
                  <button
                    type="button"
                    onClick={handleToggleStream}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-secondary hover:text-accent border border-hairline hover:border-accent/50 rounded-[2px] transition-colors cursor-pointer"
                  >
                    {isStreaming && !lockedTarget ? (
                      <>
                        <Zap className="h-3 w-3 text-accent" aria-hidden="true" />
                        <span>Live Trace</span>
                      </>
                    ) : (
                      <>
                        <Pause className="h-3 w-3 text-ink-muted" aria-hidden="true" />
                        <span>Resume Flow</span>
                      </>
                    )}
                  </button>
                ) : null}
              </div>
            </div>

            {/* DESKTOP Staggered Left-to-Right Flow Canvas */}
            <div className="hidden lg:block bg-drafting-grid px-6 py-8">
              <div className="relative w-full h-[278px]">
                <svg
                  viewBox="0 0 1000 260"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full overflow-visible pointer-events-none"
                  aria-hidden="true"
                >
                  <defs>
                    <filter
                      id={glowFilterId}
                      x="-40%"
                      y="-40%"
                      width="180%"
                      height="180%"
                    >
                      <feGaussianBlur stdDeviation="3.4" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  {/* Subtle dashed return loop: 06 Iterate -> 01 Discover */}
                  <path
                    d="M 898 228 C 898 258, 102 258, 102 98"
                    fill="none"
                    stroke="rgba(242, 239, 233, 0.08)"
                    strokeWidth="1"
                    strokeDasharray="4 5"
                    vectorEffect="non-scaling-stroke"
                  />

                  {/* Baseline continuous rail */}
                  <path
                    ref={pathRef}
                    d={FULL_FLOW_PATH}
                    fill="none"
                    stroke="rgba(242, 239, 233, 0.16)"
                    strokeWidth="1.4"
                    vectorEffect="non-scaling-stroke"
                  />

                  {/* Energized copper trail up to spark */}
                  <path
                    d={FULL_FLOW_PATH}
                    fill="none"
                    stroke="rgba(223, 109, 45, 0.34)"
                    strokeWidth="1.8"
                    strokeDasharray={`${Math.max(1, progress * pathLength)} ${pathLength}`}
                    vectorEffect="non-scaling-stroke"
                  />

                  {/* Traveling lightning bolt */}
                  <path
                    d={FULL_FLOW_PATH}
                    fill="none"
                    stroke="#df6d2d"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray={`${beamLength} ${pathLength}`}
                    strokeDashoffset={beamDashOffset}
                    filter={`url(#${glowFilterId})`}
                    vectorEffect="non-scaling-stroke"
                  />

                  {/* Hot inner core */}
                  <path
                    d={FULL_FLOW_PATH}
                    fill="none"
                    stroke="#ffd7b8"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    strokeDasharray={`${beamLength * 0.42} ${pathLength}`}
                    strokeDashoffset={beamDashOffset}
                    vectorEffect="non-scaling-stroke"
                  />

                  {/* Highlight hovered/selected thread segment cleanly */}
                  {activeTarget.kind === "thread" ? (
                    <path
                      d={SEGMENT_PATHS[activeTarget.index].d}
                      fill="none"
                      stroke="#df6d2d"
                      strokeWidth="3.2"
                      filter={`url(#${glowFilterId})`}
                      vectorEffect="non-scaling-stroke"
                    />
                  ) : null}

                  {/* Traveling spark head */}
                  <g transform={`translate(${sparkPoint.x}, ${sparkPoint.y})`}>
                    <circle
                      r="7"
                      fill="rgba(223, 109, 45, 0.32)"
                      filter={`url(#${glowFilterId})`}
                    />
                    <circle r="3" fill="#fff3e8" />
                  </g>
                </svg>

                {/* Hoverable Inter-Box Thread Nodes */}
                {SEGMENT_PATHS.map((seg, idx) => {
                  const thread = fdeThreads[idx];
                  const isThreadActive =
                    activeTarget.kind === "thread" &&
                    activeTarget.index === idx;
                  return (
                    <button
                      key={thread.id}
                      type="button"
                      onMouseEnter={() =>
                        setHoveredTarget({ kind: "thread", index: idx })
                      }
                      onMouseLeave={() => setHoveredTarget(null)}
                      onFocus={() =>
                        setHoveredTarget({ kind: "thread", index: idx })
                      }
                      onBlur={() => setHoveredTarget(null)}
                      onClick={() =>
                        setLockedTarget((prev) =>
                          prev?.kind === "thread" && prev.index === idx
                            ? null
                            : { kind: "thread", index: idx }
                        )
                      }
                      style={{
                        left: `${(seg.midX / 1000) * 100}%`,
                        top: `${(seg.midY / 260) * 100}%`,
                      }}
                      aria-label={`Inspect transition: ${thread.label}`}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 px-2.5 py-1 rounded-[2px] border font-mono text-[9px] uppercase tracking-[0.11em] whitespace-nowrap transition-all cursor-pointer ${
                        isThreadActive
                          ? "border-accent bg-accent text-canvas font-medium scale-105 shadow-[0_0_16px_rgba(223,109,45,0.35)]"
                          : "border-hairline-strong bg-canvas/95 text-ink-muted hover:border-accent hover:text-accent"
                      }`}
                    >
                      {thread.label}
                    </button>
                  );
                })}

                {/* 6 Staggered Stage Boxes */}
                {fdeStages.map((stage, idx) => {
                  const isActive =
                    activeTarget.kind === "stage" && activeTarget.index === idx;
                  const isConnectedToThread =
                    activeTarget.kind === "thread" &&
                    (activeTarget.index === idx ||
                      activeTarget.index + 1 === idx);
                  const isCharged =
                    activeTarget.kind === "stage" && idx < activeTarget.index;

                  return (
                    <button
                      key={stage.id}
                      type="button"
                      onMouseEnter={() =>
                        setHoveredTarget({ kind: "stage", index: idx })
                      }
                      onMouseLeave={() => setHoveredTarget(null)}
                      onFocus={() =>
                        setHoveredTarget({ kind: "stage", index: idx })
                      }
                      onBlur={() => setHoveredTarget(null)}
                      onClick={() => {
                        setProgress(stage.hitAt);
                        setLockedTarget((prev) =>
                          prev?.kind === "stage" && prev.index === idx
                            ? null
                            : { kind: "stage", index: idx }
                        );
                      }}
                      style={{
                        left: `${(stage.x / 1000) * 100}%`,
                        top: `${(stage.y / 260) * 100}%`,
                      }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 w-[138px] xl:w-[158px] px-3 py-2.5 border rounded-[2px] text-left transition-all duration-200 cursor-pointer ${
                        isActive
                          ? "border-accent bg-surface-elevated shadow-[0_0_24px_rgba(223,109,45,0.2),0_0_0_1px_rgba(223,109,45,0.45)]"
                          : isConnectedToThread
                            ? "border-accent/65 bg-surface-elevated"
                            : isCharged
                              ? "border-accent/35 bg-canvas/95 hover:border-accent/70"
                              : "border-hairline-strong bg-canvas/95 hover:border-ink-muted"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-mono text-[10px] tabular-nums ${
                            isActive || isCharged || isConnectedToThread
                              ? "text-accent"
                              : "text-ink-muted"
                          }`}
                        >
                          {stage.number}
                        </span>
                        <span className="relative flex h-2 w-2">
                          {isActive ? (
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent/75" />
                          ) : null}
                          <span
                            className={`relative inline-flex rounded-full h-2 w-2 ${
                              isActive
                                ? "bg-[#ffd7b8]"
                                : isCharged || isConnectedToThread
                                  ? "bg-accent/60"
                                  : "bg-hairline-strong"
                            }`}
                          />
                        </span>
                      </div>
                      <div className="mt-1.5 text-sm font-medium text-ink">
                        {stage.title}
                      </div>
                      <div className="mt-0.5 font-mono text-[10px] text-ink-muted">
                        {stage.shortTag}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* MOBILE & TABLET Vertical Flow Layout */}
            <div className="lg:hidden bg-drafting-grid p-4 sm:p-6">
              <div className="space-y-2">
                {fdeStages.map((stage, idx) => {
                  const isActive =
                    activeTarget.kind === "stage" && activeTarget.index === idx;
                  const thread = fdeThreads[idx];
                  const isThreadActive =
                    activeTarget.kind === "thread" &&
                    activeTarget.index === idx;

                  return (
                    <div key={stage.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setProgress(stage.hitAt);
                          setLockedTarget({ kind: "stage", index: idx });
                        }}
                        className={`w-full text-left px-4 py-3 border rounded-[2px] flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                          isActive
                            ? "border-accent bg-surface-elevated"
                            : "border-hairline-strong bg-canvas/95"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs text-accent tabular-nums">
                            {stage.number}
                          </span>
                          <span className="text-sm font-medium text-ink">
                            {stage.title}
                          </span>
                        </div>
                        <span className="font-mono text-[10px] text-ink-muted">
                          {stage.shortTag}
                        </span>
                      </button>

                      {thread ? (
                        <div className="flex items-center gap-3 pl-5 py-1.5">
                          <span className="w-px h-5 bg-accent/50" />
                          <button
                            type="button"
                            onClick={() =>
                              setLockedTarget({ kind: "thread", index: idx })
                            }
                            className={`px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.11em] border rounded-[2px] cursor-pointer ${
                              isThreadActive
                                ? "border-accent bg-accent text-canvas"
                                : "border-hairline bg-canvas text-ink-muted hover:border-accent hover:text-accent"
                            }`}
                          >
                            ↓ {thread.label}
                          </button>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Personal Narrative Readout Strip (Synchronized with Live Flow, Stage Hover, or Thread Hover) */}
            <div className="px-5 sm:px-7 py-5 border-t border-hairline bg-canvas/85 min-h-[112px] flex items-center">
              {activeStage ? (
                <motion.div
                  key={`stage-${activeStage.id}`}
                  initial={{ opacity: 0.5, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                  className="w-full flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="max-w-3xl">
                    <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.14em]">
                      <span className="text-accent tabular-nums">
                        {activeStage.number} · {activeStage.title}
                      </span>
                      <span className="text-ink-muted">/</span>
                      <span className="text-ink-muted">My Role Here</span>
                    </div>
                    <p className="mt-2 text-sm sm:text-base leading-relaxed text-ink">
                      {activeStage.narrative}
                    </p>
                  </div>
                  <div className="shrink-0 font-mono text-[11px] px-3 py-1.5 border border-hairline bg-surface rounded-[2px] text-ink-secondary self-start md:self-center">
                    Output:{" "}
                    <span className="text-ink">{activeStage.deliverable}</span>
                  </div>
                </motion.div>
              ) : activeThread && activeThreadEndpoints ? (
                <motion.div
                  key={`thread-${activeThread.id}`}
                  initial={{ opacity: 0.5, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                  className="w-full"
                >
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em]">
                    <span className="text-accent">
                      Thread · {activeThreadEndpoints.from.number}{" "}
                      {activeThreadEndpoints.from.title} →{" "}
                      {activeThreadEndpoints.to.number}{" "}
                      {activeThreadEndpoints.to.title}
                    </span>
                    <span className="text-ink-muted">/</span>
                    <span className="text-ink-muted">{activeThread.label}</span>
                  </div>
                  <p className="mt-2 text-sm sm:text-base leading-relaxed text-ink max-w-3xl">
                    {activeThread.narrative}
                  </p>
                </motion.div>
              ) : null}
            </div>
          </div>
        </Reveal>

        {/* Compact 3-Column Craft Strip */}
        <Reveal delay={0.1} className="mt-10">
          <div className="grid grid-cols-1 md:grid-cols-3 border-t border-l border-hairline">
            {craftDisciplines.map((item) => (
              <div
                key={item.id}
                className="p-6 border-r border-b border-hairline bg-surface/35 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-center gap-2.5 font-mono text-xs">
                    <span className="text-accent tabular-nums">
                      {item.index}
                    </span>
                    <span className="h-px w-4 bg-hairline-strong" />
                    <h3 className="uppercase tracking-[0.13em] text-ink font-medium">
                      {item.title}
                    </h3>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                    {item.line}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {item.stack.map((tech) => (
                    <span
                      key={tech}
                      className="font-mono text-[10px] px-2 py-0.5 border border-hairline bg-canvas text-ink-muted rounded-[2px]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
