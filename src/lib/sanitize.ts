import sanitizeHtml from "sanitize-html";
import { sanitizeHttpUrl, sanitizeMediaUrl } from "@/lib/urls";

// sanitize-html is parser-based (htmlparser2) and needs no DOM, so it loads in
// Vercel's serverless runtime. isomorphic-dompurify pulled in jsdom, which
// crashed there with ERR_REQUIRE_ESM.

const ALLOWED_TAGS = [
  "p",
  "br",
  "strong",
  "em",
  "u",
  "s",
  "code",
  "pre",
  "blockquote",
  "h2",
  "h3",
  "ul",
  "ol",
  "li",
  "a",
  "img",
  "hr",
];

const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: ALLOWED_TAGS,
  allowedAttributes: {
    a: ["href", "target", "rel", "title"],
    img: ["src", "alt", "title"],
  },
  allowedSchemes: ["http", "https", "mailto"],
  allowedSchemesByTag: { img: ["https"] },
  allowProtocolRelative: false,
  disallowedTagsMode: "discard",
  transformTags: {
    a: (tagName, attribs) => {
      const next = { ...attribs };
      const href = next.href;
      const safeHref = href?.trim().toLowerCase().startsWith("mailto:")
        ? href.trim()
        : sanitizeHttpUrl(href);
      if (safeHref) next.href = safeHref;
      else delete next.href;

      if (next.target === "_blank") next.rel = "noopener noreferrer";
      else delete next.target;
      return { tagName, attribs: next };
    },
    img: (tagName, attribs) => {
      const next = { ...attribs };
      const safeSrc = sanitizeMediaUrl(next.src);
      if (safeSrc) next.src = safeSrc;
      else delete next.src;
      return { tagName, attribs: next };
    },
  },
};

export function sanitizeDiscourseHtml(dirty: string): string {
  return sanitizeHtml(dirty, SANITIZE_OPTIONS);
}
