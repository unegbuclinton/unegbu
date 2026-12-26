"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import type { ProjectWorkEnvironment } from "@/data/projects";
import { Badge } from "@/components/ui/badge";
import { CaseStudyArchitecture } from "@/components/work/CaseStudyArchitecture";
import { EDITORIAL_EASE } from "@/components/motion/primitives";

type DrawerTab = "contributions" | "architecture" | "decisions";

export function ProjectDossierDrawer({
  project,
  subsectionId,
  onSelectSubsection,
  onClose,
  onPrev,
  onNext,
  totalProjects,
}: {
  project: ProjectWorkEnvironment | null;
  subsectionId: string | null;
  onSelectSubsection: (id: string) => void;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  totalProjects: number;
}) {
  const [tab, setTab] = React.useState<DrawerTab>("contributions");

  React.useEffect(() => {
    if (!project) return;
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
        setTab("contributions");
        onPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setTab("contributions");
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
  }, [project, onClose, onPrev, onNext]);

  const activeSubsection = project
    ? project.subsections.find((s) => s.id === subsectionId) ??
      project.subsections[0]
    : null;

  return (
    <AnimatePresence>
      {project && activeSubsection ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} project dossier`}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
            className="w-full max-w-2xl h-full bg-canvas border-l border-hairline-strong flex flex-col overflow-hidden shadow-2xl"
          >
            {/* Top Controls Bar */}
            <div className="px-5 sm:px-7 py-4 border-b border-hairline bg-surface flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-3 font-mono text-xs">
                <span className="text-accent tabular-nums">
                  {project.index} / {String(totalProjects).padStart(2, "0")}
                </span>
                <Badge
                  variant={
                    project.status === "Production" ? "production" : "accent"
                  }
                >
                  {project.status}
                </Badge>
                <span className="hidden sm:inline text-ink-muted">
                  {activeSubsection.badge}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setTab("contributions");
                    onPrev();
                  }}
                  className="h-8 w-8 border border-hairline hover:border-accent hover:text-accent flex items-center justify-center rounded-[2px] text-ink-secondary transition-colors cursor-pointer"
                  aria-label="Previous work environment"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab("contributions");
                    onNext();
                  }}
                  className="h-8 w-8 border border-hairline hover:border-accent hover:text-accent flex items-center justify-center rounded-[2px] text-ink-secondary transition-colors cursor-pointer"
                  aria-label="Next work environment"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="ml-1 h-8 w-8 border border-hairline-strong hover:border-ink flex items-center justify-center rounded-[2px] text-ink transition-colors cursor-pointer"
                  aria-label="Close project dossier"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-6">
              <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                {project.environment} · {project.timeframe}
              </div>

              <h2 className="mt-2 text-2xl sm:text-3xl font-medium tracking-[-0.03em] leading-tight text-ink">
                {project.title}
              </h2>

              <div className="mt-3">
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
                  About {project.title}
                </div>
                <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                  {project.summary}
                </p>
              </div>

              {/* Contribution Subsection Switcher (for multi-surface environments like Vula) */}
              {project.subsections.length > 1 ? (
                <div className="mt-5 pt-4 border-t border-hairline">
                  <div className="font-mono text-[10px] uppercase tracking-[0.15em] text-ink-muted mb-2.5">
                    My Contributions ({project.subsections.length})
                  </div>
                  <div
                    className="flex flex-wrap gap-1.5"
                    role="tablist"
                    aria-label="Contribution subsections"
                  >
                    {project.subsections.map((sub, idx) => {
                      const active = sub.id === activeSubsection.id;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => onSelectSubsection(sub.id)}
                          className={`px-3 py-1.5 font-mono text-[11px] rounded-[2px] border transition-colors cursor-pointer ${
                            active
                              ? "border-accent bg-accent-soft text-accent"
                              : "border-hairline bg-surface text-ink-secondary hover:border-hairline-strong hover:text-ink"
                          }`}
                        >
                          <span className="opacity-65 mr-1.5 tabular-nums">
                            0{idx + 1}
                          </span>
                          <span>{sub.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {/* Interactive Section Tabs */}
              <div
                className="mt-6 flex items-center gap-1 border-b border-hairline"
                role="tablist"
                aria-label="Project details"
              >
                {(
                  [
                    { id: "contributions", label: "What I Built" },
                    { id: "architecture", label: "Architecture Flow" },
                    { id: "decisions", label: "Key Decisions" },
                  ] as const
                ).map((item) => {
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setTab(item.id)}
                      className={`relative px-3.5 py-2.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                        active
                          ? "text-ink"
                          : "text-ink-muted hover:text-ink-secondary"
                      }`}
                    >
                      {active ? (
                        <motion.span
                          layoutId="dossier-tab-line"
                          transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                          className="absolute inset-x-0 bottom-0 h-[2px] bg-accent"
                        />
                      ) : null}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Tab Content */}
              <div className="mt-6">
                {tab === "contributions" ? (
                  <motion.div
                    key={`${project.slug}-${activeSubsection.id}-built`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                    className="space-y-5"
                  >
                    <div className="p-4 border-l-2 border-accent bg-surface">
                      <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
                        The Problem · {activeSubsection.role}
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                        {activeSubsection.problem}
                      </p>
                    </div>

                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted mb-3">
                        Personal Contributions — {activeSubsection.label}
                      </div>
                      <ul className="space-y-2.5">
                        {activeSubsection.contributions.map((item, idx) => (
                          <li
                            key={item.slice(0, 24)}
                            className="flex items-start gap-3 p-3.5 border border-hairline bg-surface/60 rounded-[2px]"
                          >
                            <span className="font-mono text-xs text-accent tabular-nums pt-0.5 shrink-0">
                              0{idx + 1}
                            </span>
                            <span className="text-sm leading-relaxed text-ink">
                              {item}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted mb-2.5">
                        Stack
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {activeSubsection.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="font-mono text-[11px] px-2.5 py-1 border border-hairline bg-surface text-ink-secondary rounded-[2px]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                ) : null}

                {tab === "architecture" ? (
                  <motion.div
                    key={`${project.slug}-${activeSubsection.id}-arch`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                  >
                    <CaseStudyArchitecture
                      key={`${project.slug}-${activeSubsection.id}`}
                      diagram={activeSubsection.flow}
                    />
                  </motion.div>
                ) : null}

                {tab === "decisions" ? (
                  <motion.div
                    key={`${project.slug}-${activeSubsection.id}-decisions`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                    className="space-y-3.5"
                  >
                    {activeSubsection.decisions.map((item, idx) => (
                      <div
                        key={item.decision}
                        className="p-4 border border-hairline bg-surface rounded-[2px]"
                      >
                        <div className="flex items-baseline gap-2.5">
                          <span className="font-mono text-xs text-accent tabular-nums">
                            D—0{idx + 1}
                          </span>
                          <h3 className="text-sm font-medium text-ink">
                            {item.decision}
                          </h3>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                          {item.why}
                        </p>
                      </div>
                    ))}
                  </motion.div>
                ) : null}
              </div>
            </div>

            {/* Footer Bar */}
            <div className="px-5 sm:px-7 py-3.5 border-t border-hairline bg-surface flex flex-wrap items-center justify-between gap-3 shrink-0 font-mono text-[11px]">
              <span className="text-ink-muted truncate">
                {project.links.note ?? "Use ← → to browse · ESC to close"}
              </span>
              <div className="flex items-center gap-4 shrink-0">
                {project.links.live ? (
                  <a
                    href={project.links.live.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-accent hover:underline"
                  >
                    <span>{project.links.live.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                ) : null}
                {project.links.repo ? (
                  <a
                    href={project.links.repo.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-accent hover:underline"
                  >
                    <span>View Repository</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                ) : null}
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
