import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <section className="atelier-container py-28 md:py-40">
      <div className="max-w-xl">
        <div className="font-mono text-xs uppercase tracking-[0.16em] text-accent">
          404 / Route Not Found
        </div>
        <h1 className="mt-4 text-4xl sm:text-5xl font-medium tracking-[-0.03em] text-ink">
          This route does not exist.
        </h1>
        <p className="mt-4 text-base text-ink-secondary leading-relaxed">
          The page or case study you requested may have moved. Return to the
          main portfolio index or press ⌘K to jump directly to a section.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 h-11 px-5 bg-ink text-canvas hover:bg-accent font-mono text-xs uppercase tracking-[0.12em] rounded-[2px] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Return Home</span>
        </Link>
      </div>
    </section>
  );
}
