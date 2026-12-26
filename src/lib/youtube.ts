/**
 * YouTube helpers shared by Studio (client), server actions and the public
 * Story section. Pure functions only: safe to import anywhere.
 */

export type VideoOrientation = "landscape" | "portrait";

export interface ParsedYouTubeUrl {
  id: string;
  /** Start offset in seconds, from `t=` / `start=` (0 when absent). */
  start: number;
  /** `/shorts/` links are vertical by definition. */
  isShort: boolean;
}

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
]);

/** Parses `t`/`start` values like `90`, `90s`, `1m30s`, `1h2m3s`. */
function parseStart(raw: string | null): number {
  if (!raw) return 0;
  if (/^\d+$/.test(raw)) return Number(raw);
  const match = raw.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
  if (!match || !match[0]) return 0;
  const [, h = "0", m = "0", s = "0"] = match;
  return Number(h) * 3600 + Number(m) * 60 + Number(s);
}

/**
 * Accepts the link formats YouTube's Share button and address bar produce:
 * watch?v=, youtu.be/, /shorts/, /live/, /embed/. Returns null for anything else.
 */
export function parseYouTubeUrl(input?: string | null): ParsedYouTubeUrl | null {
  const raw = input?.trim();
  if (!raw) return null;

  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;

  const host = url.hostname.toLowerCase();
  const segments = url.pathname.split("/").filter(Boolean);
  let id: string | undefined;
  let isShort = false;

  if (host === "youtu.be" || host === "www.youtu.be") {
    id = segments[0];
  } else if (YOUTUBE_HOSTS.has(host)) {
    if (segments[0] === "watch") {
      id = url.searchParams.get("v") ?? undefined;
    } else if (["shorts", "live", "embed", "v"].includes(segments[0] ?? "")) {
      id = segments[1];
      isShort = segments[0] === "shorts";
    }
  }

  if (!id || !VIDEO_ID.test(id)) return null;

  const start = parseStart(
    url.searchParams.get("t") ?? url.searchParams.get("start")
  );
  return { id, start, isShort };
}

/** Normalized link stored in the database. */
export function canonicalYouTubeUrl(video: ParsedYouTubeUrl): string {
  const base = video.isShort
    ? `https://www.youtube.com/shorts/${video.id}`
    : `https://www.youtube.com/watch?v=${video.id}`;
  if (!video.start) return base;
  return `${base}${video.isShort ? "?" : "&"}t=${video.start}`;
}

/**
 * hqdefault (480x360) always exists. It is 4:3 with black bars around the
 * video, which the Story card crops away by framing it at the video's ratio.
 */
export function youTubeThumbnailUrl(id: string): string {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

/** Privacy-enhanced embed: no tracking cookies until the visitor presses play. */
export function youTubeEmbedUrl(id: string, start = 0): string {
  const params = new URLSearchParams({
    autoplay: "1",
    rel: "0",
    playsinline: "1",
  });
  if (start > 0) params.set("start", String(start));
  return `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`;
}

export function normalizeOrientation(value: unknown): VideoOrientation {
  return value === "portrait" ? "portrait" : "landscape";
}
