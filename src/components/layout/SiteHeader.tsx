"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { ArrowUpRight, Command, Menu, X } from "lucide-react";
import { profile } from "@/data/profile";
import { LagosClock } from "@/components/layout/LagosClock";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { EDITORIAL_EASE } from "@/components/motion/primitives";

const navItems = [
  { label: "Work", href: "/#work", num: "01" },
  { label: "Approach", href: "/#approach", num: "02" },
  { label: "Discourse", href: "/#discourse", num: "03" },
  { label: "Story", href: "/#story", num: "04" },
  { label: "Contact", href: "/#contact", num: "05" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const isStudio = pathname.startsWith("/studio");
  const [openOnPath, setOpenOnPath] = React.useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = React.useState(false);
  const mobileOpen = openOnPath === pathname;
  const setMobileOpen = (value: boolean | ((prev: boolean) => boolean)) => {
    const next = typeof value === "function" ? value(mobileOpen) : value;
    setOpenOnPath(next ? pathname : null);
  };

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-hairline bg-canvas/88 backdrop-blur-md">
        <div className="atelier-container h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="group flex items-center gap-3 text-ink transition-colors"
            aria-label="Clinton Unegbu — Home"
          >
            <span className="h-7 w-7 border border-hairline-strong bg-surface flex items-center justify-center font-mono text-[11px] font-medium tracking-[0.08em] text-ink group-hover:border-accent group-hover:text-accent transition-colors rounded-[2px]">
              {profile.monogram}
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-sm font-medium tracking-[-0.02em]">
                {profile.name}
              </span>
              <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted mt-1">
                Lagos, NG · <LagosClock className="tabular-nums" />
              </span>
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-8"
          >
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group inline-flex items-baseline gap-1.5 text-xs font-mono uppercase tracking-[0.12em] text-ink-secondary hover:text-ink transition-colors"
              >
                <span className="text-[10px] text-ink-muted group-hover:text-accent transition-colors tabular-nums">
                  {item.num}
                </span>
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            {!isStudio ? (
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                className="hidden sm:inline-flex items-center gap-1.5 h-8 px-2.5 border border-hairline bg-surface hover:border-hairline-strong text-ink-secondary hover:text-ink font-mono text-[11px] rounded-[2px] transition-colors cursor-pointer"
                aria-label="Open quick navigation menu (Command K)"
              >
                <Command className="h-3 w-3 text-ink-muted" />
                <span>K</span>
              </button>
            ) : null}

            <a
              href={`mailto:${profile.email}`}
              className="hidden sm:inline-flex items-center gap-1.5 h-8 px-3 border border-hairline-strong bg-surface hover:border-accent hover:text-accent font-mono text-[11px] uppercase tracking-[0.12em] text-ink rounded-[2px] transition-colors"
            >
              <span>Talk</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center h-9 w-9 border border-hairline bg-surface text-ink hover:border-hairline-strong rounded-[2px] cursor-pointer"
              aria-expanded={mobileOpen}
              aria-label={
                mobileOpen ? "Close navigation menu" : "Open navigation menu"
              }
            >
              {mobileOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <motion.div
          style={{ scaleX, transformOrigin: "left" }}
          className="h-px bg-accent w-full"
          aria-hidden="true"
        />

        <AnimatePresence>
          {mobileOpen ? (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.26, ease: EDITORIAL_EASE }}
              className="md:hidden border-t border-hairline bg-canvas overflow-hidden"
            >
              <nav
                aria-label="Mobile navigation"
                className="atelier-container py-5 flex flex-col gap-1"
              >
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between py-3 border-b border-hairline text-ink hover:text-accent transition-colors"
                  >
                    <span className="text-base font-medium tracking-[-0.01em]">
                      {item.label}
                    </span>
                    <span className="font-mono text-xs text-ink-muted tabular-nums">
                      {item.num}
                    </span>
                  </Link>
                ))}
                <div className="pt-4 flex items-center justify-between gap-4 font-mono text-xs text-ink-muted">
                  <span>
                    Lagos, NG · <LagosClock className="tabular-nums" />
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      setPaletteOpen(true);
                    }}
                    className="text-accent hover:underline cursor-pointer"
                  >
                    Quick Jump (⌘K)
                  </button>
                </div>
              </nav>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>

      {!isStudio ? (
        <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
      ) : null}
    </>
  );
}
