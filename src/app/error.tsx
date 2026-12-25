"use client";

import * as React from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="atelier-container py-28 md:py-40">
      <div className="max-w-xl">
        <div className="font-mono text-xs uppercase tracking-[0.16em] text-accent">
          Runtime Error
        </div>
        <h1 className="mt-4 text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-ink">
          Something interrupted this view.
        </h1>
        <p className="mt-4 text-base text-ink-secondary leading-relaxed">
          An unexpected rendering error occurred. You can retry loading this
          view or return to the homepage.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 h-11 px-5 bg-ink text-canvas hover:bg-accent font-mono text-xs uppercase tracking-[0.12em] rounded-[2px] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Try Again</span>
          </button>
          <Link
            href="/"
            className="inline-flex items-center h-11 px-5 border border-hairline-strong text-ink hover:border-ink font-mono text-xs uppercase tracking-[0.12em] rounded-[2px] transition-colors"
          >
            Return Home
          </Link>
        </div>
      </div>
    </section>
  );
}
