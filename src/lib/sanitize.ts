import DOMPurify from "isomorphic-dompurify";
import { sanitizeHttpUrl, sanitizeMediaUrl } from "@/lib/urls";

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

const ALLOWED_ATTR = ["href", "target", "rel", "src", "alt", "title"];

let hookRegistered = false;

function ensureHooks() {
  if (hookRegistered) return;
  hookRegistered = true;

  DOMPurify.addHook("afterSanitizeAttributes", (node) => {
    const tag = node.tagName?.toUpperCase();

    if (tag === "A") {
      const href = node.getAttribute("href");
      const safeHref = href?.startsWith("mailto:")
        ? href
        : sanitizeHttpUrl(href);
      if (!safeHref) {
        node.removeAttribute("href");
      } else {
        node.setAttribute("href", safeHref);
      }
      if (node.getAttribute("target") === "_blank") {
        node.setAttribute("rel", "noopener noreferrer");
      }
    }

    if (tag === "IMG") {
      const src = node.getAttribute("src");
      const safeSrc = sanitizeMediaUrl(src);
      if (!safeSrc) {
        node.removeAttribute("src");
      } else {
        node.setAttribute("src", safeSrc);
      }
    }
  });
}

export function sanitizeDiscourseHtml(dirty: string): string {
  ensureHooks();
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    ALLOW_DATA_ATTR: false,
    ALLOWED_URI_REGEXP: /^(?:https?:|mailto:|\/images\/)/i,
  });
}
