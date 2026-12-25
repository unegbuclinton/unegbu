import { ArrowUp, ArrowUpRight } from "lucide-react";
import { profile } from "@/data/profile";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="section-rule bg-canvas">
      <div className="atelier-container py-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono text-[11px] text-ink-muted">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="text-ink">© {year} {profile.name}</span>
          <span>
            {profile.location.city}, {profile.location.country}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          {profile.socials.map((social) => (
            <a
              key={social.id}
              href={social.href}
              target={social.external ? "_blank" : undefined}
              rel={social.external ? "noopener noreferrer" : undefined}
              className="inline-flex items-center gap-1 uppercase tracking-[0.12em] text-ink-secondary hover:text-accent transition-colors"
            >
              <span>{social.label}</span>
              <ArrowUpRight className="h-3 w-3" />
            </a>
          ))}
          <a
            href="#top"
            className="inline-flex items-center gap-1 uppercase tracking-[0.12em] text-ink-muted hover:text-ink transition-colors"
          >
            <span>Top</span>
            <ArrowUp className="h-3 w-3" />
          </a>
        </div>
      </div>
    </footer>
  );
}
