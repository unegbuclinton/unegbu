"use client";

import * as React from "react";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { projects } from "@/data/projects";
import { CaseStudyArchitecture } from "@/components/work/CaseStudyArchitecture";
import { ProjectDossierDrawer } from "@/components/work/ProjectDossierDrawer";
import {
  EDITORIAL_EASE,
  Reveal,
  SectionHeader,
} from "@/components/motion/primitives";

export function SelectedWorkSection() {
  const [hoveredSlug, setHoveredSlug] = React.useState(projects[0].slug);
  const [hoveredSubId, setHoveredSubId] = React.useState(
    projects[0].subsections[0].id
  );
  const [openSlug, setOpenSlug] = React.useState<string | null>(null);
  const [openSubId, setOpenSubId] = React.useState<string | null>(null);

  const previewProject =
    projects.find((p) => p.slug === hoveredSlug) ?? projects[0];
  const previewSubsection =
    previewProject.subsections.find((s) => s.id === hoveredSubId) ??
    previewProject.subsections[0];

  const openIndex = openSlug
    ? projects.findIndex((p) => p.slug === openSlug)
    : -1;
  const openProject = openIndex >= 0 ? projects[openIndex] : null;

  const openDossier = React.useCallback((slug: string, subId?: string) => {
    const target = projects.find((p) => p.slug === slug);
    if (!target) return;
    const chosenSub = subId ?? target.subsections[0].id;
    setHoveredSlug(slug);
    setHoveredSubId(chosenSub);
    setOpenSlug(slug);
    setOpenSubId(chosenSub);
  }, []);

  React.useEffect(() => {
    const handler = (event: Event) => {
      const customEvent = event as CustomEvent<{
        slug: string;
        subsectionId?: string;
      }>;
      if (customEvent.detail?.slug) {
        openDossier(customEvent.detail.slug, customEvent.detail.subsectionId);
      }
    };
    window.addEventListener("open-project-dossier", handler);
    return () => window.removeEventListener("open-project-dossier", handler);
  }, [openDossier]);

  const handlePrev = React.useCallback(() => {
    const idx = projects.findIndex((p) => p.slug === openSlug);
    const prev =
      idx < 0
        ? projects[0]
        : projects[(idx - 1 + projects.length) % projects.length];
    setOpenSlug(prev.slug);
    setHoveredSlug(prev.slug);
    setHoveredSubId(prev.subsections[0].id);
    setOpenSubId(prev.subsections[0].id);
  }, [openSlug]);

  const handleNext = React.useCallback(() => {
    const idx = projects.findIndex((p) => p.slug === openSlug);
    const next =
      idx < 0 ? projects[0] : projects[(idx + 1) % projects.length];
    setOpenSlug(next.slug);
    setHoveredSlug(next.slug);
    setHoveredSubId(next.subsections[0].id);
    setOpenSubId(next.subsections[0].id);
  }, [openSlug]);

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="section-rule py-20 md:py-28 scroll-mt-16"
    >
      <div className="atelier-container">
        <div id="work-heading">
          <SectionHeader
            index="01"
            eyebrow="Selected Work"
            title={
              <>
                Work environments,{" "}
                <span className="font-serif italic font-normal text-ink-secondary">
                  mapped by decision flow.
                </span>
              </>
            }
            description="Organized by product environment rather than isolated tickets—open any environment or contribution track to inspect what I built, its flow architecture, and key trade-offs."
          />
        </div>

        <div className="mt-12 md:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Work Environments Ledger */}
          <div className="lg:col-span-6 border-t border-hairline">
            {projects.map((project, index) => {
              const isSelected = project.slug === hoveredSlug;
              return (
                <Reveal key={project.slug} delay={index * 0.05}>
                  <div
                    onMouseEnter={() => {
                      setHoveredSlug(project.slug);
                      if (
                        !project.subsections.some((s) => s.id === hoveredSubId)
                      ) {
                        setHoveredSubId(project.subsections[0].id);
                      }
                    }}
                    className={`border-b border-hairline transition-colors px-4 sm:px-5 py-7 ${
                      isSelected ? "bg-surface/85" : "hover:bg-surface/40"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                      <div className="flex items-center gap-2.5">
                        <span className="text-accent tabular-nums">
                          {project.index}
                        </span>
                        <span className="uppercase tracking-[0.12em] text-ink-muted">
                          {project.environment}
                        </span>
                      </div>
                      <span className="text-ink-muted tabular-nums">
                        {project.timeframe}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => openDossier(project.slug)}
                      className="group w-full text-left mt-3 cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <h3 className="text-2xl sm:text-[1.75rem] font-medium tracking-[-0.025em] text-ink group-hover:text-accent transition-colors">
                          {project.title}
                        </h3>
                        <span className="mt-0.5 h-8 w-8 border border-hairline group-hover:border-accent group-hover:bg-accent group-hover:text-canvas flex items-center justify-center rounded-[2px] shrink-0 transition-colors">
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </span>
                      </div>

                      <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                        {project.summary}
                      </p>
                    </button>

                    {/* Contribution Subsections directly accessible under the environment */}
                    {project.subsections.length > 1 ? (
                      <div className="mt-5 pt-4 border-t border-hairline">
                        <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted mb-2.5">
                          Contributions inside {project.title} — click to inspect
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {project.subsections.map((sub, subIdx) => {
                            const isSubFocused =
                              isSelected && hoveredSubId === sub.id;
                            return (
                              <button
                                key={sub.id}
                                type="button"
                                onMouseEnter={() => {
                                  setHoveredSlug(project.slug);
                                  setHoveredSubId(sub.id);
                                }}
                                onClick={() => openDossier(project.slug, sub.id)}
                                className={`flex items-center justify-between gap-2 px-3 py-2 border rounded-[2px] text-left transition-colors cursor-pointer ${
                                  isSubFocused
                                    ? "border-accent bg-accent-soft/50 text-ink"
                                    : "border-hairline bg-canvas/80 text-ink-secondary hover:border-hairline-strong hover:text-ink"
                                }`}
                              >
                                <span className="text-xs font-medium truncate">
                                  <span className="font-mono text-[10px] text-accent mr-1.5 tabular-nums">
                                    0{subIdx + 1}
                                  </span>
                                  {sub.label}
                                </span>
                                <ArrowUpRight className="h-3 w-3 text-ink-muted shrink-0" />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-1.5">
                          {project.highlights.map((tag) => (
                            <span
                              key={tag}
                              className="font-mono text-[10px] px-2 py-0.5 border border-hairline bg-canvas/80 text-ink-muted rounded-[2px]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => openDossier(project.slug)}
                          className="font-mono text-[10px] uppercase tracking-[0.12em] text-accent hover:underline cursor-pointer"
                        >
                          Open Dossier →
                        </button>
                      </div>
                    )}
                  </div>
                </Reveal>
              );
            })}
          </div>

          {/* Synchronized Live Mermaid Flow Diagram Preview (Desktop) */}
          <div className="hidden lg:block lg:col-span-6 lg:sticky lg:top-24">
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted mb-3 flex items-center justify-between gap-3">
              <span>
                Decision Flow · {previewProject.title}
                {previewProject.subsections.length > 1
                  ? ` / ${previewSubsection.label}`
                  : ""}
              </span>
              <button
                type="button"
                onClick={() =>
                  openDossier(previewProject.slug, previewSubsection.id)
                }
                className="text-accent hover:underline cursor-pointer"
              >
                Full Dossier ↗
              </button>
            </div>

            <motion.div
              key={`${previewProject.slug}-${previewSubsection.id}`}
              initial={{ opacity: 0.55, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
            >
              <CaseStudyArchitecture
                diagram={previewSubsection.flow}
                compact
              />
            </motion.div>
          </div>
        </div>
      </div>

      <ProjectDossierDrawer
        project={openProject}
        subsectionId={openSubId}
        onSelectSubsection={(id) => {
          setOpenSubId(id);
          setHoveredSubId(id);
        }}
        onClose={() => setOpenSlug(null)}
        onPrev={handlePrev}
        onNext={handleNext}
        totalProjects={projects.length}
      />
    </section>
  );
}
