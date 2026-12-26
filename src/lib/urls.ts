import { MEDIA_BUCKET } from "@/lib/supabase/config";

export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) return `https://${vercelProd.replace(/\/+$/, "")}`;

  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) return `https://${vercelUrl.replace(/\/+$/, "")}`;

  return "https://clintonunegbu.dev";
}

/**
 * Resolves the Supabase Magic Link callback URL:
 * 1. Explicit STUDIO_MAGIC_LINK_REDIRECT_URL env var (if valid http/https URL)
 * 2. Current deployment origin when `origin` matches the incoming request `host`
 * 3. `${getSiteUrl()}/studio/callback`
 */
export function getStudioMagicLinkRedirectUrl(
  requestOrigin?: string | null,
  requestHost?: string | null
): string {
  const explicit = sanitizeHttpUrl(process.env.STUDIO_MAGIC_LINK_REDIRECT_URL);
  if (explicit) return explicit;

  if (requestOrigin) {
    const safeOrigin = sanitizeHttpUrl(requestOrigin);
    if (safeOrigin) {
      try {
        const parsed = new URL(safeOrigin);
        const normalizedHost = requestHost?.trim().toLowerCase();
        const isLocal =
          parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
        if (
          (normalizedHost && parsed.host.toLowerCase() === normalizedHost) ||
          (process.env.NODE_ENV !== "production" && isLocal)
        ) {
          return `${parsed.origin}/studio/callback`;
        }
      } catch {
        // Fall through to siteUrl
      }
    }
  }

  return `${getSiteUrl()}/studio/callback`;
}

/**
 * Allows only explicit http: or https: URLs. Returns null for javascript:, data:, or malformed inputs.
 */
export function sanitizeHttpUrl(input?: string | null): string | null {
  const raw = input?.trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Allows only local `/images/...` assets or HTTPS URLs pointing to the configured
 * Supabase Storage public media bucket (prevents next/image crashes and arbitrary external URLs).
 */
export function sanitizeMediaUrl(input?: string | null): string | null {
  const raw = input?.trim();
  if (!raw) return null;

  if (raw.startsWith("/images/") && !raw.includes("..")) {
    return raw;
  }

  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:") return null;

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
    if (supabaseUrl) {
      const expectedHost = new URL(supabaseUrl).hostname;
      if (parsed.hostname !== expectedHost) return null;
    } else if (!parsed.hostname.endsWith(".supabase.co")) {
      return null;
    }

    if (!parsed.pathname.startsWith(`/storage/v1/object/public/${MEDIA_BUCKET}/`)) {
      return null;
    }

    return parsed.toString();
  } catch {
    return null;
  }
}

export function extractStoragePathFromPublicUrl(
  publicUrl?: string | null
): string | null {
  const clean = sanitizeMediaUrl(publicUrl);
  if (!clean || clean.startsWith("/images/")) return null;
  const prefix = `/storage/v1/object/public/${MEDIA_BUCKET}/`;
  try {
    const parsed = new URL(clean);
    if (!parsed.pathname.startsWith(prefix)) return null;
    return decodeURIComponent(parsed.pathname.slice(prefix.length));
  } catch {
    return null;
  }
}
