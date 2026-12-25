"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Check,
  Command,
  Copy,
  FileCode2,
  Hash,
  Search,
  X,
} from "lucide-react";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { EDITORIAL_EASE } from "@/components/motion/primitives";

interface PaletteItem {
  id: string;
  group: "Sections" | "Project Dossiers" | "Actions";
  label: string;
  meta: string;
  intent:
    | { kind: "section"; sectionId: string }
    | { kind: "dossier"; slug: string; subsectionId?: string }
    | { kind: "copy-email" }
    | { kind: "external"; href: string };
}

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = React.useState("");
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const [copiedEmail, setCopiedEmail] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [pendingDossier, setPendingDossier] = React.useState<{
    slug: string;
    subsectionId?: string;
  } | null>(null);

  React.useEffect(() => {
    if (!pendingDossier) return;
    const id = window.setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent("open-project-dossier", { detail: pendingDossier })
      );
      setPendingDossier(null);
    }, 120);
    return () => window.clearTimeout(id);
  }, [pendingDossier]);

  const closePalette = React.useCallback(() => {
    setQuery("");
    setSelectedIndex(0);
    onOpenChange(false);
  }, [onOpenChange]);

  React.useEffect(() => {
    if (!copiedEmail) return;
    const id = window.setTimeout(() => {
      setCopiedEmail(false);
      closePalette();
    }, 850);
    return () => window.clearTimeout(id);
  }, [copiedEmail, closePalette]);

  const jumpToSection = React.useCallback(
    (id: string) => {
      closePalette();
      if (pathname !== "/") {
        router.push(`/#${id}`);
        return;
      }
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      } else {
        window.location.hash = id;
      }
    },
    [closePalette, pathname, router]
  );

  const openProjectDossier = React.useCallback(
    (slug: string, subsectionId?: string) => {
      closePalette();
      if (pathname !== "/") {
        router.push("/#work");
        return;
      }
      const el = document.getElementById("work");
      if (el) el.scrollIntoView({ behavior: "smooth" });
      setPendingDossier({ slug, subsectionId });
    },
    [closePalette, pathname, router]
  );

  const copyEmail = React.useCallback(async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
    } catch {
      window.location.href = `mailto:${profile.email}`;
      closePalette();
    }
  }, [closePalette]);

  const executeItem = React.useCallback(
    (item: PaletteItem) => {
      switch (item.intent.kind) {
        case "section":
          jumpToSection(item.intent.sectionId);
          break;
        case "dossier":
          openProjectDossier(item.intent.slug, item.intent.subsectionId);
          break;
        case "copy-email":
          void copyEmail();
          break;
        case "external":
          closePalette();
          window.open(item.intent.href, "_blank", "noopener,noreferrer");
          break;
      }
    },
    [jumpToSection, openProjectDossier, copyEmail, closePalette]
  );

  const items = React.useMemo<PaletteItem[]>(() => {
    const sections: PaletteItem[] = [
      {
        id: "sec-work",
        group: "Sections",
        label: "Selected Work",
        meta: "01",
        intent: { kind: "section", sectionId: "work" },
      },
      {
        id: "sec-approach",
        group: "Sections",
        label: "Approach & Craft (FDE 01–06)",
        meta: "02",
        intent: { kind: "section", sectionId: "approach" },
      },
      {
        id: "sec-discourse",
        group: "Sections",
        label: "Discourse (Essays & Notes)",
        meta: "03",
        intent: { kind: "section", sectionId: "discourse" },
      },
      {
        id: "sec-story",
        group: "Sections",
        label: "Story & Moments",
        meta: "04",
        intent: { kind: "section", sectionId: "story" },
      },
      {
        id: "sec-contact",
        group: "Sections",
        label: "About & Contact",
        meta: "05",
        intent: { kind: "section", sectionId: "contact" },
      },
    ];

    const studyItems: PaletteItem[] = projects.flatMap((p) =>
      p.subsections.length > 1
        ? [
            {
              id: `work-${p.slug}`,
              group: "Project Dossiers" as const,
              label: `${p.title} — All Contributions`,
              meta: p.status,
              intent: { kind: "dossier" as const, slug: p.slug },
            },
            ...p.subsections.map((sub) => ({
              id: `work-${p.slug}-${sub.id}`,
              group: "Project Dossiers" as const,
              label: `${p.title} / ${sub.label}`,
              meta: sub.role,
              intent: {
                kind: "dossier" as const,
                slug: p.slug,
                subsectionId: sub.id,
              },
            })),
          ]
        : [
            {
              id: `work-${p.slug}`,
              group: "Project Dossiers" as const,
              label: p.title,
              meta: p.status,
              intent: { kind: "dossier" as const, slug: p.slug },
            },
          ]
    );

    const externalSocialActions: PaletteItem[] = profile.socials
      .filter((s) => s.external)
      .map((social) => ({
        id: `act-${social.id}`,
        group: "Actions" as const,
        label: `Open ${social.label}`,
        meta: "External",
        intent: { kind: "external" as const, href: social.href },
      }));

    const actions: PaletteItem[] = [
      {
        id: "act-copy-email",
        group: "Actions",
        label: copiedEmail
          ? "Email Copied"
          : `Copy Email (${profile.email})`,
        meta: "Clipboard",
        intent: { kind: "copy-email" },
      },
      ...externalSocialActions,
    ];

    return [...sections, ...studyItems, ...actions];
  }, [copiedEmail]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.meta.toLowerCase().includes(q)
    );
  }, [items, query]);

  const activeIndex = filtered.length
    ? Math.min(selectedIndex, filtered.length - 1)
    : 0;

  React.useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const id = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(id);
    };
  }, [open]);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) {
          closePalette();
        } else {
          setQuery("");
          setSelectedIndex(0);
          onOpenChange(true);
        }
      } else if (e.key === "Escape" && open) {
        e.preventDefault();
        e.stopPropagation();
        closePalette();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [open, onOpenChange, closePalette]);

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((i) =>
        filtered.length ? (i + 1) % filtered.length : 0
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((i) =>
        filtered.length ? (i - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === "Enter" && filtered[activeIndex]) {
      e.preventDefault();
      executeItem(filtered[activeIndex]);
    }
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          data-command-palette="open"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[60] flex items-start justify-center bg-black/75 backdrop-blur-xs pt-[12vh] px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Quick navigation command palette"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closePalette();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
            className="w-full max-w-xl border border-hairline-strong bg-surface shadow-2xl rounded-[2px] overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-hairline">
              <Search
                className="h-4 w-4 text-ink-muted shrink-0"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                onKeyDown={handleInputKeyDown}
                placeholder="Jump to section, open a project dossier, or copy email..."
                className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none focus-visible:outline-none"
                aria-label="Search navigation commands"
              />
              <button
                type="button"
                onClick={closePalette}
                className="p-1 text-ink-muted hover:text-ink transition-colors cursor-pointer"
                aria-label="Close command palette"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[52vh] overflow-y-auto py-2">
              {filtered.length === 0 ? (
                <div className="px-4 py-10 text-center font-mono text-xs text-ink-muted uppercase tracking-[0.12em]">
                  No matching destinations
                </div>
              ) : (
                (["Sections", "Project Dossiers", "Actions"] as const).map(
                  (group) => {
                    const groupItems = filtered.filter(
                      (item) => item.group === group
                    );
                    if (!groupItems.length) return null;
                    return (
                      <div key={group} className="mb-2 last:mb-0">
                        <div className="px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                          {group}
                        </div>
                        {groupItems.map((item) => {
                          const globalIdx = filtered.indexOf(item);
                          const active = globalIdx === activeIndex;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onMouseEnter={() => setSelectedIndex(globalIdx)}
                              onClick={() => executeItem(item)}
                              className={`w-full flex items-center justify-between gap-4 px-4 py-2.5 text-left transition-colors cursor-pointer ${
                                active
                                  ? "bg-surface-elevated text-ink"
                                  : "text-ink-secondary hover:text-ink"
                              }`}
                            >
                              <span className="flex items-center gap-3 min-w-0">
                                {group === "Sections" ? (
                                  <Hash
                                    className={`h-3.5 w-3.5 shrink-0 ${
                                      active ? "text-accent" : "text-ink-muted"
                                    }`}
                                  />
                                ) : group === "Project Dossiers" ? (
                                  <FileCode2
                                    className={`h-3.5 w-3.5 shrink-0 ${
                                      active ? "text-accent" : "text-ink-muted"
                                    }`}
                                  />
                                ) : item.id === "act-copy-email" ? (
                                  copiedEmail ? (
                                    <Check className="h-3.5 w-3.5 shrink-0 text-live" />
                                  ) : (
                                    <Copy
                                      className={`h-3.5 w-3.5 shrink-0 ${
                                        active
                                          ? "text-accent"
                                          : "text-ink-muted"
                                      }`}
                                    />
                                  )
                                ) : (
                                  <ArrowUpRight
                                    className={`h-3.5 w-3.5 shrink-0 ${
                                      active ? "text-accent" : "text-ink-muted"
                                    }`}
                                  />
                                )}
                                <span className="text-sm truncate">
                                  {item.label}
                                </span>
                              </span>
                              <span className="font-mono text-[11px] text-ink-muted shrink-0">
                                {item.meta}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    );
                  }
                )
              )}
            </div>

            <div className="flex items-center justify-between px-4 py-2.5 border-t border-hairline bg-canvas/60 font-mono text-[11px] text-ink-muted">
              <span className="flex items-center gap-1.5">
                <Command className="h-3 w-3" />
                <span>↑ ↓ Navigate · Enter to open</span>
              </span>
              <span>ESC</span>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
