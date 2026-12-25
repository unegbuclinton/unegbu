"use client";

import * as React from "react";
import { motion, MotionConfig, type HTMLMotionProps } from "motion/react";
import { cn } from "@/lib/utils";

export const EDITORIAL_EASE = [0.16, 1, 0.3, 1] as const;

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

interface RevealProps extends HTMLMotionProps<"div"> {
  delay?: number;
  y?: number;
  duration?: number;
}

export function Reveal({
  children,
  className,
  delay = 0,
  y = 18,
  duration = 0.65,
  ...props
}: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration, delay, ease: EDITORIAL_EASE }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeader({
  index,
  eyebrow,
  title,
  description,
  className,
}: {
  index: string;
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  className?: string;
}) {
  return (
    <div className={cn("grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10", className)}>
      <Reveal className="lg:col-span-4 flex items-start gap-3">
        <span className="font-mono text-xs text-accent tabular-nums tracking-[0.14em] pt-0.5">
          {index}
        </span>
        <span className="h-px w-6 bg-hairline-strong mt-2 shrink-0" aria-hidden="true" />
        <span className="font-mono text-xs uppercase tracking-[0.16em] text-ink-muted">
          {eyebrow}
        </span>
      </Reveal>
      <Reveal delay={0.08} className="lg:col-span-8">
        <h2 className="text-[clamp(1.9rem,3.6vw,3.15rem)] font-medium tracking-[-0.03em] leading-[1.06] text-ink">
          {title}
        </h2>
        {description ? (
          <p className="mt-5 max-w-2xl text-base md:text-lg leading-relaxed text-ink-secondary">
            {description}
          </p>
        ) : null}
      </Reveal>
    </div>
  );
}
