"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowDownRight, ArrowUpRight, MapPin } from "lucide-react";
import { profile } from "@/data/profile";
import { SystemsBlueprintCanvas } from "@/components/sections/SystemsBlueprintCanvas";
import { EDITORIAL_EASE } from "@/components/motion/primitives";

export function HeroSection() {
  return (
    <section
      aria-label="Introduction"
      className="relative pt-8 pb-16 md:pt-14 md:pb-24"
    >
      <div className="atelier-container">
        {/* Minimal Location & Status Strip */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
          className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-hairline font-mono text-[11px] uppercase tracking-[0.14em]"
        >
          <span className="inline-flex items-center gap-2 text-ink-secondary">
            <MapPin className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>
              {profile.location.city}, {profile.location.country}
            </span>
          </span>

          {profile.availability.active ? (
            <span
              className="inline-flex items-center gap-2 text-ink-secondary"
              title={profile.availability.detail}
            >
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-live/60" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-live" />
              </span>
              <span>{profile.availability.label}</span>
            </span>
          ) : null}
        </motion.div>

        {/* Core Hero Split */}
        <div className="pt-10 md:pt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 flex flex-col">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05, ease: EDITORIAL_EASE }}
              className="font-mono text-xs uppercase tracking-[0.16em] text-accent"
            >
              {profile.roleLine}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1, ease: EDITORIAL_EASE }}
              className="mt-5 text-[clamp(2.65rem,5.6vw,5.1rem)] font-medium tracking-[-0.038em] leading-[0.98] text-ink"
            >
              <span className="block">{profile.headline.lead}</span>
              <span className="block font-serif italic font-normal text-[1.06em] tracking-[-0.015em] text-ink mt-1">
                {profile.headline.emphasis}
                <span className="text-accent not-italic font-sans">.</span>
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.18, ease: EDITORIAL_EASE }}
              className="mt-6 max-w-xl text-base md:text-lg leading-[1.65] text-ink-secondary"
            >
              {profile.subheadline}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.26, ease: EDITORIAL_EASE }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <Link
                href="#work"
                className="inline-flex items-center gap-2.5 h-11 px-5 bg-ink text-canvas hover:bg-accent hover:text-canvas font-mono text-xs uppercase tracking-[0.13em] font-medium rounded-[2px] transition-colors"
              >
                <span>Explore Work</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                href="#contact"
                className="inline-flex items-center h-11 px-5 border border-hairline-strong bg-transparent text-ink hover:border-ink hover:bg-surface font-mono text-xs uppercase tracking-[0.13em] rounded-[2px] transition-colors"
              >
                Get in Touch
              </Link>

              <div className="flex items-center gap-5 sm:ml-3 pt-1 sm:pt-0">
                {profile.socials
                  .filter((s) => s.id !== "email")
                  .map((social) => (
                    <a
                      key={social.id}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-xs uppercase tracking-[0.12em] text-ink-secondary hover:text-accent transition-colors"
                    >
                      <span>{social.label}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ))}
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: EDITORIAL_EASE }}
            className="lg:col-span-5"
          >
            <SystemsBlueprintCanvas />
          </motion.div>
        </div>

        {/* Crisp Proof Bar — Personal Track Record */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.34, ease: EDITORIAL_EASE }}
          className="mt-14 md:mt-18 pt-7 border-t border-hairline grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-10"
        >
          {profile.highlights.map((item, idx) => (
            <div key={item.value} className="flex flex-col gap-2">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[11px] text-accent tabular-nums">
                  0{idx + 1}
                </span>
                <span className="text-base sm:text-lg font-medium text-ink tracking-[-0.02em]">
                  {item.value}
                </span>
              </div>
              <span className="text-sm text-ink-secondary leading-relaxed">
                {item.label}
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
