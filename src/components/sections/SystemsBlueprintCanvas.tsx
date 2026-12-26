"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Pause, Zap } from "lucide-react";
import { EDITORIAL_EASE } from "@/components/motion/primitives";

type ModeId = "systems" | "ai" | "fde";

interface SignalStep {
  id: string;
  num: string;
  label: string;
  tech: string;
  signal: string;
  /** Fraction along the circuit path (0..1) where the current hits this node */
  hitAt: number;
}

interface SimulatorMode {
  id: ModeId;
  label: string;
  scenario: string;
  steps: [SignalStep, SignalStep, SignalStep, SignalStep];
}

const MODES: SimulatorMode[] = [
  {
    id: "systems",
    label: "System Design",
    scenario: "Architecting systems that scale and work reliably.",
    steps: [
      {
        id: "frontend",
        num: "01",
        label: "Frontend Applications",
        tech: "UI · State",
        signal:
          "Interfaces built for complex workflows, clear state boundaries, and fast iteration.",
        hitAt: 0.08,
      },
      {
        id: "backend",
        num: "02",
        label: "Backend Services & APIs",
        tech: "APIs · Contracts",
        signal:
          "Typed services, webhook verification, and clean external integrations.",
        hitAt: 0.36,
      },
      {
        id: "data",
        num: "03",
        label: "Data & Persistence",
        tech: "Postgres · Models",
        signal:
          "Relational schemas, transactional state machines, and persistence you can audit.",
        hitAt: 0.68,
      },
      {
        id: "infra",
        num: "04",
        label: "Infrastructure & Workers",
        tech: "Queues · Async",
        signal:
          "Background processing, workers that retry safely, telemetry, and dependable deployments.",
        hitAt: 0.94,
      },
    ],
  },
  {
    id: "ai",
    label: "Applied AI",
    scenario: "Turning AI capabilities into useful products.",
    steps: [
      {
        id: "llms",
        num: "01",
        label: "LLMs & Orchestration",
        tech: "Models · Routing",
        signal:
          "Structured outputs, model orchestration, and deterministic fallback paths.",
        hitAt: 0.08,
      },
      {
        id: "agents",
        num: "02",
        label: "Agents & Tool Calling",
        tech: "MCP · Guardrails",
        signal:
          "Scoped tool calling workflows executing real actions under typed contracts.",
        hitAt: 0.36,
      },
      {
        id: "context",
        num: "03",
        label: "Context & Retrieval",
        tech: "RAG · Provenance",
        signal:
          "Inspectable document chunking and retrieval pipelines grounded in business data.",
        hitAt: 0.68,
      },
      {
        id: "automation",
        num: "04",
        label: "Workflow Automation",
        tech: "Operations",
        signal:
          "Integrating AI into everyday business workflows with traceable human oversight.",
        hitAt: 0.94,
      },
    ],
  },
  {
    id: "fde",
    label: "FDE",
    scenario: "Bridging business problems and engineering execution.",
    steps: [
      {
        id: "identify",
        num: "01",
        label: "Problem Identification",
        tech: "Discovery",
        signal:
          "Working closely with teams to uncover real operational bottlenecks and constraints.",
        hitAt: 0.08,
      },
      {
        id: "architecture",
        num: "02",
        label: "Solution Architecture",
        tech: "Design",
        signal:
          "Turning customer requirements into clean, configurable product capabilities.",
        hitAt: 0.36,
      },
      {
        id: "implementation",
        num: "03",
        label: "Implementation & Integration",
        tech: "Execution",
        signal:
          "Building across APIs, data layers, UIs, and external systems, start to finish.",
        hitAt: 0.68,
      },
      {
        id: "deployment",
        num: "04",
        label: "Deployment & Iteration",
        tech: "Feedback Loop",
        signal:
          "Shipping into live environments and improving continuously from real usage.",
        hitAt: 0.94,
      },
    ],
  },
];

// Precision S-curve circuit routing through the 4 card centers in a 400x188 viewBox:
// Node 01 center ~(92, 42) -> Node 02 center ~(308, 42)
// -> smooth orthogonal channel down to y=94 -> across to x=92 -> down to Node 03 ~(92, 146)
// -> straight across to Node 04 ~(308, 146)
const CIRCUIT_PATH =
  "M 92 42 L 308 42 L 308 88 Q 308 94 302 94 L 98 94 Q 92 94 92 100 L 92 146 L 308 146";

export function SystemsBlueprintCanvas() {
  const prefersReducedMotion = useReducedMotion();
  const uid = React.useId().replaceAll(":", "");
  const glowFilterId = `copper-current-glow-${uid}`;

  const [modeId, setModeId] = React.useState<ModeId>("systems");
  const [isStreaming, setIsStreaming] = React.useState(true);
  const [isVisible, setIsVisible] = React.useState(true);
  const [progress, setProgress] = React.useState(0.08);
  const [sparkPoint, setSparkPoint] = React.useState({ x: 92, y: 42 });
  const [pathLength, setPathLength] = React.useState(860);

  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const pathRef = React.useRef<SVGPathElement | null>(null);
  const mode = MODES.find((m) => m.id === modeId) ?? MODES[0];

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Determine active step from real-time current progress
  const activeStep = React.useMemo(() => {
    if (progress < 0.27) return 0;
    if (progress < 0.56) return 1;
    if (progress < 0.84) return 2;
    return 3;
  }, [progress]);

  const currentStep = mode.steps[activeStep];

  // Safely measure SVG path length (guards Firefox NS_ERROR_FAILURE on hidden SVGs)
  React.useEffect(() => {
    if (!pathRef.current) return;
    try {
      const len = pathRef.current.getTotalLength();
      if (Number.isFinite(len) && len > 0) setPathLength(len);
    } catch {
      // SVG hidden on narrow viewport; keep fallback length
    }
  }, [isVisible]);

  // Continuous live electric current animation (paused off-screen or when tab hidden)
  React.useEffect(() => {
    if (!isStreaming || prefersReducedMotion || !isVisible) return;

    let rafId = 0;
    let lastTime = performance.now();
    const CYCLE_MS = 6400;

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
  }, [isStreaming, prefersReducedMotion, isVisible, modeId]);

  // Synchronize exact SVG spark coordinates safely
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
      // Ignore while SVG is display: none on mobile
    }
  }, [progress]);

  const handleSelectMode = (nextMode: ModeId) => {
    setModeId(nextMode);
    setProgress(0.04);
    setIsStreaming(true);
  };

  const handleClickNode = (idx: number) => {
    setIsStreaming(false);
    setProgress(mode.steps[idx].hitAt);
  };

  const beamLength = Math.max(70, pathLength * 0.16);
  const beamDashOffset = -(progress * pathLength) + beamLength * 0.2;

  return (
    <div
      ref={containerRef}
      className="border border-hairline bg-surface rounded-[2px] overflow-hidden"
    >
      {/* Top Mode + Stream Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-hairline bg-canvas/60">
        <div
          className="flex items-center gap-1"
          role="tablist"
          aria-label="Live thinking flow mode"
        >
          {MODES.map((m) => {
            const selected = m.id === modeId;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => handleSelectMode(m.id)}
                className={`relative px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.1em] rounded-[2px] transition-colors cursor-pointer whitespace-nowrap ${
                  selected
                    ? "text-ink"
                    : "text-ink-muted hover:text-ink-secondary"
                }`}
              >
                {selected ? (
                  <motion.span
                    layoutId="hero-sim-tab"
                    transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                    className="absolute inset-0 bg-surface-elevated border border-hairline-strong rounded-[2px]"
                    aria-hidden="true"
                  />
                ) : null}
                <span className="relative z-10">{m.label}</span>
              </button>
            );
          })}
        </div>

        {!prefersReducedMotion ? (
          <button
            type="button"
            onClick={() => setIsStreaming((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-secondary hover:text-accent border border-hairline hover:border-accent/50 rounded-[2px] transition-colors cursor-pointer"
            aria-label={isStreaming ? "Pause live current" : "Resume live current"}
          >
            {isStreaming ? (
              <>
                <Zap className="h-3 w-3 text-accent" aria-hidden="true" />
                <span>Live Flow</span>
              </>
            ) : (
              <>
                <Pause className="h-3 w-3 text-ink-muted" aria-hidden="true" />
                <span>Resume</span>
              </>
            )}
          </button>
        ) : null}
      </div>

      {/* Circuit Canvas */}
      <div className="bg-drafting-grid p-4 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <p className="text-xs text-ink-secondary">{mode.scenario}</p>
          <span className="font-mono text-[10px] uppercase tracking-[0.13em] text-ink-muted shrink-0">
            Click any node
          </span>
        </div>

        <div className="relative">
          {/* Desktop/Tablet Electric Current SVG Layer */}
          <svg
            viewBox="0 0 400 188"
            preserveAspectRatio="none"
            className="hidden sm:block pointer-events-none absolute inset-0 w-full h-full overflow-visible"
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
                <feGaussianBlur stdDeviation="3.2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Base unlit circuit rail */}
            <path
              ref={pathRef}
              d={CIRCUIT_PATH}
              fill="none"
              stroke="rgba(242, 239, 233, 0.14)"
              strokeWidth="1.2"
              vectorEffect="non-scaling-stroke"
            />

            {/* Energized trail up to current position */}
            <path
              d={CIRCUIT_PATH}
              fill="none"
              stroke="rgba(223, 109, 45, 0.35)"
              strokeWidth="1.6"
              strokeDasharray={`${Math.max(1, progress * pathLength)} ${pathLength}`}
              vectorEffect="non-scaling-stroke"
            />

            {/* High-voltage traveling copper lightning bolt */}
            <path
              d={CIRCUIT_PATH}
              fill="none"
              stroke="#df6d2d"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeDasharray={`${beamLength} ${pathLength}`}
              strokeDashoffset={beamDashOffset}
              filter={`url(#${glowFilterId})`}
              vectorEffect="non-scaling-stroke"
            />

            {/* Bright core highlight inside the lightning bolt */}
            <path
              d={CIRCUIT_PATH}
              fill="none"
              stroke="#ffd7b8"
              strokeWidth="1.15"
              strokeLinecap="round"
              strokeDasharray={`${beamLength * 0.42} ${pathLength}`}
              strokeDashoffset={beamDashOffset}
              vectorEffect="non-scaling-stroke"
            />

            {/* Traveling spark head */}
            <g transform={`translate(${sparkPoint.x}, ${sparkPoint.y})`}>
              <circle
                r="6.5"
                fill="rgba(223, 109, 45, 0.32)"
                filter={`url(#${glowFilterId})`}
              />
              <circle r="2.8" fill="#fff2e6" />
            </g>
          </svg>

          {/* Mobile Vertical Live Electric Rail */}
          <div
            className="sm:hidden pointer-events-none absolute left-2 top-3 bottom-3 w-[2px] bg-hairline overflow-hidden"
            aria-hidden="true"
          >
            <div
              className="w-full bg-accent transition-[height] duration-100"
              style={{ height: `${Math.round(progress * 100)}%` }}
            />
          </div>

          {/* 4 Interactive Stage Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-x-8 sm:gap-y-7 pl-6 sm:pl-0">
            {mode.steps.map((step, idx) => {
              const isEnergized = idx === activeStep;
              const isCharged = idx < activeStep;
              return (
                <button
                  key={`${mode.id}-${step.id}`}
                  type="button"
                  onClick={() => handleClickNode(idx)}
                  aria-pressed={isEnergized}
                  className={`relative z-10 text-left p-3.5 border rounded-[2px] transition-all duration-200 cursor-pointer ${
                    isEnergized
                      ? "border-accent bg-surface-elevated shadow-[0_0_22px_rgba(223,109,45,0.18),0_0_0_1px_rgba(223,109,45,0.45)]"
                      : isCharged
                        ? "border-accent/40 bg-canvas/95 hover:border-accent/70"
                        : "border-hairline-strong bg-canvas/92 hover:border-ink-muted"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-[10px] tabular-nums transition-colors ${
                        isEnergized || isCharged
                          ? "text-accent"
                          : "text-ink-muted"
                      }`}
                    >
                      {step.num}
                    </span>
                    <span className="font-mono text-[10px] text-ink-muted">
                      {step.tech}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <span className="text-[13px] font-medium leading-snug text-ink">
                      {step.label}
                    </span>
                    <span className="relative flex h-2 w-2 shrink-0">
                      {isEnergized ? (
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent/75" />
                      ) : null}
                      <span
                        className={`relative inline-flex rounded-full h-2 w-2 transition-colors ${
                          isEnergized
                            ? "bg-[#ffd7b8]"
                            : isCharged
                              ? "bg-accent/60"
                              : "bg-hairline-strong"
                        }`}
                      />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Synchronized Live Thought Readout */}
      <div className="px-4 py-3.5 border-t border-hairline bg-canvas/85 min-h-[62px] flex items-center overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${mode.id}-${currentStep.id}`}
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -18 }}
            transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
            className="flex items-start gap-2.5 text-xs leading-relaxed w-full"
          >
            <span className="font-mono text-accent tabular-nums shrink-0 mt-0.5">
              [{currentStep.num}]
            </span>
            <span className="text-ink-secondary">
              <span className="text-ink font-medium">{currentStep.label}:</span>{" "}
              {currentStep.signal}
            </span>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
