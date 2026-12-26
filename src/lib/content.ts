import { createClient } from "@supabase/supabase-js";
import {
  discourseEntries as staticDiscourse,
  type DiscourseCategory,
  type DiscourseEntry,
} from "@/data/discourse";
import { moments as staticMoments, type MomentEntry } from "@/data/moments";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { sanitizeDiscourseHtml } from "@/lib/sanitize";
import { sanitizeHttpUrl, sanitizeMediaUrl } from "@/lib/urls";
import { normalizeOrientation, parseYouTubeUrl } from "@/lib/youtube";

export interface DiscoursePostItem extends DiscourseEntry {
  id?: string;
  contentHtml?: string;
  coverImageUrl?: string;
  published?: boolean;
}

export interface StoryMomentItem extends MomentEntry {
  published?: boolean;
  sortOrder?: number;
}

/**
 * Cookie-free public anon client so the homepage never calls `cookies()`,
 * remains ISR-cacheable (`revalidatePath("/")` works properly), and never fails
 * when an admin visits `/` with an expired session cookie.
 */
function createPublicSupabaseClient() {
  if (!isSupabaseConfigured()) return null;
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}

function formatMonthYear(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return "2026";
  }
}

export async function getPublishedDiscourse(): Promise<DiscoursePostItem[]> {
  try {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return staticDiscourse;

    const { data, error } = await supabase
      .from("discourse_posts")
      .select(
        "id, slug, title, category, excerpt, content_html, cover_image_url, read_time, published, external_label, external_href, created_at"
      )
      .eq("published", true)
      .order("created_at", { ascending: false });

    if (error || !data) {
      return staticDiscourse;
    }

    return data.map((row, idx) => {
      const safeExternalHref = sanitizeHttpUrl(
        row.external_href as string | null
      );
      return {
        id: row.id as string,
        slug: row.slug as string,
        index: `D—${String(idx + 1).padStart(2, "0")}`,
        title: row.title as string,
        category: row.category as DiscourseCategory,
        date: formatMonthYear(row.created_at as string),
        readTime: (row.read_time as string) || "3 min",
        excerpt: (row.excerpt as string) || "",
        body: [],
        contentHtml: sanitizeDiscourseHtml((row.content_html as string) || ""),
        coverImageUrl:
          sanitizeMediaUrl(row.cover_image_url as string | null) ?? undefined,
        published: true,
        externalLink:
          safeExternalHref && row.external_label
            ? {
                label: row.external_label as string,
                href: safeExternalHref,
              }
            : undefined,
      };
    });
  } catch {
    return staticDiscourse;
  }
}

export const MOMENT_COLUMNS =
  "id, tag, title, location, moment_date, caption, image_url, sort_order, published";
export const MOMENT_VIDEO_COLUMNS = "video_url, video_orientation";
/** Postgres `undefined_column`: the video migration has not been run yet. */
export const UNDEFINED_COLUMN = "42703";

function toMomentVideo(
  videoUrl: unknown,
  orientation: unknown
): MomentEntry["video"] {
  const parsed = parseYouTubeUrl(typeof videoUrl === "string" ? videoUrl : null);
  if (!parsed) return undefined;
  return {
    youtubeId: parsed.id,
    start: parsed.start || undefined,
    orientation: normalizeOrientation(orientation),
  };
}

export async function getPublishedMoments(): Promise<StoryMomentItem[]> {
  try {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return staticMoments;

    const query = (columns: string) =>
      supabase
        .from("story_moments")
        .select(columns)
        .eq("published", true)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false })
        .returns<Record<string, unknown>[]>();

    let { data, error } = await query(`${MOMENT_COLUMNS}, ${MOMENT_VIDEO_COLUMNS}`);
    // Video columns not migrated yet (supabase/schema.sql): keep serving photos.
    if (error?.code === UNDEFINED_COLUMN) {
      ({ data, error } = await query(MOMENT_COLUMNS));
    }

    if (error || !data) {
      return staticMoments;
    }

    return data.map((row, idx) => ({
      id: row.id as string,
      frame: String(idx + 1).padStart(2, "0"),
      tag: row.tag as MomentEntry["tag"],
      title: row.title as string,
      location: (row.location as string) || "Lagos, Nigeria",
      date: (row.moment_date as string) || "2026",
      caption: (row.caption as string) || "",
      imageSrc: sanitizeMediaUrl(row.image_url as string | null) ?? undefined,
      video: toMomentVideo(row.video_url, row.video_orientation),
      aspect: idx % 2 === 0 ? "landscape" : "portrait",
      published: true,
      sortOrder: (row.sort_order as number) ?? idx,
    }));
  } catch {
    return staticMoments;
  }
}
