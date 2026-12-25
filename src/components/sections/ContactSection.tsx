"use client";

import * as React from "react";
import { ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import { profile } from "@/data/profile";
import { Reveal } from "@/components/motion/primitives";

export function ContactSection() {
  const [copied, setCopied] = React.useState(false);
  const timerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="section-rule py-20 md:py-28 scroll-mt-16"
    >
      <div className="atelier-container">
        {/* Personal About Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-16 md:pb-20 border-b border-hairline">
          <Reveal className="lg:col-span-5">
            <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.16em]">
              <span className="text-accent tabular-nums">05</span>
              <span className="h-px w-6 bg-hairline-strong" aria-hidden="true" />
              <span className="text-ink-muted">About &amp; Contact</span>
            </div>

            <blockquote className="mt-6 font-serif italic text-2xl sm:text-3xl leading-[1.26] text-ink border-l-2 border-accent pl-5">
              &ldquo;{profile.about.lead}&rdquo;
            </blockquote>
          </Reveal>

          <Reveal delay={0.06} className="lg:col-span-7 space-y-4">
            {profile.about.paragraphs.map((p) => (
              <p
                key={p.slice(0, 28)}
                className="text-base leading-[1.75] text-ink-secondary"
              >
                {p}
              </p>
            ))}
          </Reveal>
        </div>

        {/* Closing Contact Spread */}
        <div className="pt-16 md:pt-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <Reveal className="lg:col-span-7">
            <h2
              id="contact-heading"
              className="text-[clamp(2.1rem,4.4vw,3.9rem)] font-medium tracking-[-0.035em] leading-[1.03] text-ink"
            >
              Let&apos;s build something{" "}
              <span className="font-serif italic font-normal text-ink">
                that actually works
              </span>
              <span className="text-accent">.</span>
            </h2>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-ink-secondary">
              {profile.contact.body}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex items-center gap-2.5 h-11 px-5 bg-ink text-canvas hover:bg-accent hover:text-canvas font-mono text-xs uppercase tracking-[0.13em] font-medium rounded-[2px] transition-colors"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>Send an Email</span>
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-2 h-11 px-5 border border-hairline-strong bg-surface hover:border-ink text-ink font-mono text-xs uppercase tracking-[0.12em] rounded-[2px] transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-live" aria-hidden="true" />
                    <span className="text-live">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                    <span>Copy Email</span>
                  </>
                )}
              </button>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-5">
            <div className="border border-hairline bg-surface rounded-[2px] divide-y divide-hairline">
              {profile.socials.map((social) => (
                <a
                  key={social.id}
                  href={social.href}
                  target={social.external ? "_blank" : undefined}
                  rel={social.external ? "noopener noreferrer" : undefined}
                  className="group flex items-center justify-between gap-4 px-5 py-4 hover:bg-surface-elevated transition-colors"
                >
                  <div className="min-w-0">
                    <div className="font-mono text-[10px] uppercase tracking-[0.15em] text-ink-muted">
                      {social.label}
                    </div>
                    <div className="mt-1 text-sm text-ink group-hover:text-accent transition-colors truncate">
                      {social.handle}
                    </div>
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 text-ink-muted group-hover:text-accent shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
