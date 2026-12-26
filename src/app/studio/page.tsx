import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { discourseEntries } from "@/data/discourse";
import { moments } from "@/data/moments";
import {
  getStudioAdminEmail,
  isSupabaseConfigured,
} from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { StudioAuthGate } from "@/components/studio/StudioAuthGate";
import {
  StudioWorkspace,
  type StudioMomentRow,
  type StudioPostRow,
} from "@/components/studio/StudioWorkspace";
import type { DiscourseCategory } from "@/data/discourse";
import type { MomentEntry } from "@/data/moments";
import {
  MOMENT_COLUMNS,
  MOMENT_VIDEO_COLUMNS,
  UNDEFINED_COLUMN,
} from "@/lib/content";
import { normalizeOrientation } from "@/lib/youtube";

export const metadata: Metadata = {
  title: "Studio",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function staticToStudioPosts(): StudioPostRow[] {
  return discourseEntries.map((entry) => ({
    id: `static-${entry.slug}`,
    slug: entry.slug,
    title: entry.title,
    category: entry.category,
    excerpt: entry.excerpt,
    contentHtml: entry.body.map((p) => `<p>${escapeHtml(p)}</p>`).join(""),
    coverImageUrl: "",
    readTime: entry.readTime,
    published: true,
    externalLabel: entry.externalLink?.label ?? "",
    externalHref: entry.externalLink?.href ?? "",
  }));
}

function staticToStudioMoments(): StudioMomentRow[] {
  return moments.map((m) => ({
    id: `static-${m.id}`,
    tag: m.tag,
    title: m.title,
    location: m.location,
    momentDate: m.date,
    caption: m.caption,
    imageUrl: m.imageSrc ?? "",
    videoUrl: "",
    videoOrientation: "landscape",
    published: true,
  }));
}

export default async function StudioPage({
  searchParams,
}: {
  searchParams: Promise<{ auth_error?: string }>;
}) {
  const adminEmail = getStudioAdminEmail();
  const params = await searchParams;
  const authError =
    typeof params.auth_error === "string" ? params.auth_error : null;

  if (!isSupabaseConfigured()) {
    // Fail closed in production so /studio is never exposed unauthenticated
    if (process.env.NODE_ENV === "production") {
      notFound();
    }
    return (
      <StudioWorkspace
        mode="preview"
        initialPosts={staticToStudioPosts()}
        initialMoments={staticToStudioMoments()}
      />
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return <StudioAuthGate authError={authError} />;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <StudioAuthGate authError={authError} />;
  }

  if (user.email?.toLowerCase() !== adminEmail) {
    return <StudioAuthGate unauthorizedEmail={user.email} />;
  }

  const queryMoments = (columns: string) =>
    supabase
      .from("story_moments")
      .select(columns)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })
      .returns<Record<string, unknown>[]>();

  const [postsRes, firstMomentsRes] = await Promise.all([
    supabase
      .from("discourse_posts")
      .select(
        "id, slug, title, category, excerpt, content_html, cover_image_url, read_time, published, external_label, external_href"
      )
      .order("updated_at", { ascending: false }),
    queryMoments(`${MOMENT_COLUMNS}, ${MOMENT_VIDEO_COLUMNS}`),
  ]);

  // Video columns not migrated yet: Studio still works for photos.
  const videoColumnsMissing = firstMomentsRes.error?.code === UNDEFINED_COLUMN;
  const momentsRes = videoColumnsMissing
    ? await queryMoments(MOMENT_COLUMNS)
    : firstMomentsRes;

  const initialPosts: StudioPostRow[] = (postsRes.data ?? []).map((row) => ({
    id: row.id as string,
    slug: row.slug as string,
    title: row.title as string,
    category: row.category as DiscourseCategory,
    excerpt: (row.excerpt as string) || "",
    contentHtml: (row.content_html as string) || "<p></p>",
    coverImageUrl: (row.cover_image_url as string) || "",
    readTime: (row.read_time as string) || "3 min",
    published: Boolean(row.published),
    externalLabel: (row.external_label as string) || "",
    externalHref: (row.external_href as string) || "",
  }));

  const initialMoments: StudioMomentRow[] = (momentsRes.data ?? []).map(
    (row) => ({
      id: row.id as string,
      tag: row.tag as MomentEntry["tag"],
      title: row.title as string,
      location: (row.location as string) || "Lagos, Nigeria",
      momentDate: (row.moment_date as string) || "2026",
      caption: (row.caption as string) || "",
      imageUrl: (row.image_url as string) || "",
      videoUrl: (row.video_url as string) || "",
      videoOrientation: normalizeOrientation(row.video_orientation),
      published: Boolean(row.published),
    })
  );

  return (
    <StudioWorkspace
      mode="live"
      initialPosts={initialPosts}
      initialMoments={initialMoments}
      videoColumnsMissing={videoColumnsMissing}
    />
  );
}
