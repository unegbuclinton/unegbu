"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpDown,
  BookOpen,
  Camera,
  Check,
  Database,
  Film,
  ImageIcon,
  LogOut,
  Plus,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import type { DiscourseCategory } from "@/data/discourse";
import type { MomentEntry } from "@/data/moments";
import { TipTapEditor } from "@/components/studio/TipTapEditor";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { MEDIA_BUCKET } from "@/lib/supabase/config";
import {
  parseYouTubeUrl,
  type VideoOrientation,
} from "@/lib/youtube";
import { VideoThumbnail } from "@/components/story/VideoThumbnail";
import { MomentArrangeList } from "@/components/studio/MomentArrangeList";
import {
  createSignedImageUploadAction,
  deleteDiscoursePostAction,
  deleteStoryMomentAction,
  reorderStoryMomentsAction,
  saveDiscoursePostAction,
  saveStoryMomentAction,
  signOutStudioAction,
} from "@/app/studio/actions";

export interface StudioPostRow {
  id: string;
  slug: string;
  title: string;
  category: DiscourseCategory;
  excerpt: string;
  contentHtml: string;
  coverImageUrl: string;
  readTime: string;
  published: boolean;
  externalLabel: string;
  externalHref: string;
}

export interface StudioMomentRow {
  id: string;
  tag: MomentEntry["tag"];
  title: string;
  location: string;
  momentDate: string;
  caption: string;
  /** Photo moments: the photo. Video moments: optional custom cover. */
  imageUrl: string;
  videoUrl: string;
  videoOrientation: VideoOrientation;
  published: boolean;
}

type MomentMedia = "photo" | "video";

const DISCOURSE_CATEGORIES: DiscourseCategory[] = [
  "Engineering",
  "FDE",
  "AI Systems",
  "Product",
];

const MOMENT_TAGS: MomentEntry["tag"][] = [
  "Team & Events",
  "In the Build",
  "Field Work",
  "Off Keyboard",
];

const EMPTY_POST: StudioPostRow = {
  id: "",
  slug: "",
  title: "",
  category: "Engineering",
  excerpt: "",
  contentHtml: "<p></p>",
  coverImageUrl: "",
  readTime: "3 min",
  published: false,
  externalLabel: "",
  externalHref: "",
};

const EMPTY_MOMENT: StudioMomentRow = {
  id: "",
  tag: "Team & Events",
  title: "",
  location: "Lagos, Nigeria",
  momentDate: "2026",
  caption: "",
  imageUrl: "",
  videoUrl: "",
  videoOrientation: "landscape",
  published: true,
};

export function StudioWorkspace({
  mode,
  initialPosts,
  initialMoments,
  videoColumnsMissing = false,
}: {
  mode: "live" | "preview";
  initialPosts: StudioPostRow[];
  initialMoments: StudioMomentRow[];
  /** True until the story_moments video migration has been run in Supabase. */
  videoColumnsMissing?: boolean;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = React.useState<"discourse" | "story">(
    "discourse"
  );
  const [posts, setPosts] = React.useState<StudioPostRow[]>(initialPosts);
  const [moments, setMoments] =
    React.useState<StudioMomentRow[]>(initialMoments);

  const [postDraft, setPostDraft] = React.useState<StudioPostRow>(
    initialPosts[0] ?? EMPTY_POST
  );
  const [editorSessionKey, setEditorSessionKey] = React.useState<string>(
    initialPosts[0]?.id || "new-0"
  );
  const [momentDraft, setMomentDraft] =
    React.useState<StudioMomentRow>(EMPTY_MOMENT);
  const [momentMedia, setMomentMedia] = React.useState<MomentMedia>("photo");
  /** Working copy while arranging; null when not in arrange mode. */
  const [arrangeDraft, setArrangeDraft] = React.useState<
    StudioMomentRow[] | null
  >(null);

  /** Loads a moment into the form (or clears it), keeping the Photo/Video switch in sync. */
  const openMomentDraft = (moment: StudioMomentRow) => {
    setMomentDraft(moment);
    setMomentMedia(moment.videoUrl ? "video" : "photo");
  };

  const parsedVideo =
    momentMedia === "video" ? parseYouTubeUrl(momentDraft.videoUrl) : null;

  const handleVideoUrlChange = (value: string) => {
    const parsed = parseYouTubeUrl(value);
    setMomentDraft((prev) => ({
      ...prev,
      videoUrl: value,
      // Shorts are always vertical; other links keep whatever was chosen.
      videoOrientation: parsed?.isShort ? "portrait" : prev.videoOrientation,
    }));
  };

  const [saving, setSaving] = React.useState(false);
  const [uploadingPhoto, setUploadingPhoto] = React.useState(false);
  const [uploadingCover, setUploadingCover] = React.useState(false);
  const [notice, setNotice] = React.useState<{
    tone: "ok" | "err";
    text: string;
  } | null>(null);

  const photoInputRef = React.useRef<HTMLInputElement>(null);
  const coverInputRef = React.useRef<HTMLInputElement>(null);
  const noticeTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (noticeTimerRef.current) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const flashNotice = React.useCallback((tone: "ok" | "err", text: string) => {
    if (noticeTimerRef.current) {
      window.clearTimeout(noticeTimerRef.current);
    }
    setNotice({ tone, text });
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice(null);
      noticeTimerRef.current = null;
    }, 4500);
  }, []);

  const selectPost = (post: StudioPostRow) => {
    setPostDraft(post);
    setEditorSessionKey(post.id || `new-${Date.now()}`);
  };

  /**
   * Uploads directly from browser to Supabase Storage using a signed URL token,
   * supporting up to 10 MB files cleanly on Vercel without hitting serverless body limits.
   */
  const uploadToSupabaseStorage = React.useCallback(
    async (
      file: File,
      folder: "discourse" | "moments"
    ): Promise<string | null> => {
      if (mode === "preview") {
        return await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = () =>
            resolve(typeof reader.result === "string" ? reader.result : null);
          reader.readAsDataURL(file);
        });
      }

      const supabase = createBrowserSupabaseClient();
      if (!supabase) {
        flashNotice("err", "Supabase client is not configured.");
        return null;
      }

      try {
        const res = await createSignedImageUploadAction({
          folder,
          contentType: file.type,
          size: file.size,
        });
        if (!res.ok) {
          flashNotice("err", res.error);
          return null;
        }

        const { path, token, publicUrl } = res.data;
        const { error: uploadError } = await supabase.storage
          .from(MEDIA_BUCKET)
          .uploadToSignedUrl(path, token, file, {
            contentType: file.type,
          });

        if (uploadError) {
          flashNotice("err", uploadError.message);
          return null;
        }

        flashNotice("ok", "Image uploaded to Supabase Storage.");
        return publicUrl;
      } catch {
        flashNotice("err", "Image upload failed. Please try again.");
        return null;
      }
    },
    [mode, flashNotice]
  );

  const handleUploadInlineImage = React.useCallback(
    (file: File) => uploadToSupabaseStorage(file, "discourse"),
    [uploadToSupabaseStorage]
  );

  const handleCoverImagePicked = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadingCover(true);
    try {
      const url = await uploadToSupabaseStorage(file, "discourse");
      if (url) {
        setPostDraft((prev) => ({ ...prev, coverImageUrl: url }));
      }
    } finally {
      setUploadingCover(false);
    }
  };

  const handleSavePost = async (publishState: boolean) => {
    if (!postDraft.title.trim()) {
      flashNotice("err", "Add a post title before saving.");
      return;
    }

    if (mode === "preview") {
      const localId = postDraft.id || `local-${Date.now()}`;
      const saved: StudioPostRow = {
        ...postDraft,
        id: localId,
        published: publishState,
      };
      setPosts((prev) => {
        const exists = prev.some((p) => p.id === localId);
        return exists
          ? prev.map((p) => (p.id === localId ? saved : p))
          : [saved, ...prev];
      });
      setPostDraft(saved);
      flashNotice(
        "ok",
        "Saved in local preview. Connect Supabase in .env.local to publish live."
      );
      return;
    }

    setSaving(true);
    try {
      const res = await saveDiscoursePostAction({
        id: postDraft.id || undefined,
        slug: postDraft.slug || undefined,
        title: postDraft.title,
        category: postDraft.category,
        excerpt: postDraft.excerpt,
        contentHtml: postDraft.contentHtml,
        coverImageUrl: postDraft.coverImageUrl || null,
        readTime: postDraft.readTime,
        published: publishState,
        externalLabel: postDraft.externalLabel,
        externalHref: postDraft.externalHref,
      });

      if (!res.ok) {
        flashNotice("err", res.error);
        return;
      }

      const saved = res.data;
      const mapped: StudioPostRow = {
        id: saved.id as string,
        slug: saved.slug as string,
        title: saved.title as string,
        category: saved.category as DiscourseCategory,
        excerpt: (saved.excerpt as string) || "",
        contentHtml: (saved.content_html as string) || "",
        coverImageUrl: (saved.cover_image_url as string) || "",
        readTime: (saved.read_time as string) || "3 min",
        published: Boolean(saved.published),
        externalLabel: (saved.external_label as string) || "",
        externalHref: (saved.external_href as string) || "",
      };

      setPosts((prev) => {
        const exists = prev.some((p) => p.id === mapped.id);
        return exists
          ? prev.map((p) => (p.id === mapped.id ? mapped : p))
          : [mapped, ...prev];
      });
      setPostDraft(mapped);
      flashNotice(
        "ok",
        publishState ? "Published to Discourse." : "Draft saved."
      );
      router.refresh();
    } catch {
      flashNotice("err", "Failed to save post. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePost = async (id: string) => {
    if (!id) return;
    if (!window.confirm("Delete this Discourse post?")) return;

    if (mode === "preview") {
      const remaining = posts.filter((p) => p.id !== id);
      setPosts(remaining);
      selectPost(remaining[0] ?? EMPTY_POST);
      flashNotice("ok", "Removed from local preview.");
      return;
    }

    setSaving(true);
    try {
      const res = await deleteDiscoursePostAction(id);
      if (!res.ok) {
        flashNotice("err", res.error);
        return;
      }
      const remaining = posts.filter((p) => p.id !== id);
      setPosts(remaining);
      selectPost(remaining[0] ?? EMPTY_POST);
      flashNotice("ok", "Post deleted.");
      router.refresh();
    } catch {
      flashNotice("err", "Failed to delete post. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleStoryPhotoPicked = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadingPhoto(true);
    try {
      const url = await uploadToSupabaseStorage(file, "moments");
      if (url) {
        setMomentDraft((prev) => ({ ...prev, imageUrl: url }));
      }
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSaveMoment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!momentDraft.title.trim()) {
      flashNotice("err", "Add a title for this moment.");
      return;
    }
    if (momentMedia === "video" && !parsedVideo) {
      flashNotice(
        "err",
        "Paste a YouTube video link (from YouTube's Share button)."
      );
      return;
    }
    // Switching a moment to Photo removes its video.
    const videoUrl = momentMedia === "video" ? momentDraft.videoUrl.trim() : "";

    if (mode === "preview") {
      const localId = momentDraft.id || `moment-${Date.now()}`;
      const saved: StudioMomentRow = { ...momentDraft, id: localId, videoUrl };
      setMoments((prev) => {
        const exists = prev.some((m) => m.id === localId);
        return exists
          ? prev.map((m) => (m.id === localId ? saved : m))
          : [saved, ...prev];
      });
      openMomentDraft(EMPTY_MOMENT);
      flashNotice(
        "ok",
        "Moment saved in local preview. Connect Supabase in .env.local to publish live."
      );
      return;
    }

    setSaving(true);
    try {
      const res = await saveStoryMomentAction({
        id: momentDraft.id || undefined,
        tag: momentDraft.tag,
        title: momentDraft.title,
        location: momentDraft.location,
        momentDate: momentDraft.momentDate,
        caption: momentDraft.caption,
        imageUrl: momentDraft.imageUrl || null,
        // Undefined leaves the video columns alone until they exist.
        videoUrl: videoColumnsMissing ? undefined : videoUrl,
        videoOrientation: momentDraft.videoOrientation,
        published: momentDraft.published,
      });

      if (!res.ok) {
        flashNotice("err", res.error);
        return;
      }

      const saved = res.data;
      const mapped: StudioMomentRow = {
        id: saved.id as string,
        tag: saved.tag as MomentEntry["tag"],
        title: saved.title as string,
        location: (saved.location as string) || "Lagos, Nigeria",
        momentDate: (saved.moment_date as string) || "2026",
        caption: (saved.caption as string) || "",
        imageUrl: (saved.image_url as string) || "",
        videoUrl: (saved.video_url as string) || "",
        videoOrientation:
          saved.video_orientation === "portrait" ? "portrait" : "landscape",
        published: Boolean(saved.published),
      };

      setMoments((prev) => {
        const exists = prev.some((m) => m.id === mapped.id);
        return exists
          ? prev.map((m) => (m.id === mapped.id ? mapped : m))
          : [mapped, ...prev];
      });
      openMomentDraft(EMPTY_MOMENT);
      flashNotice(
        "ok",
        mapped.published ? "Story moment published." : "Story moment saved as draft."
      );
      router.refresh();
    } catch {
      flashNotice("err", "Failed to save moment. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveArrangement = async () => {
    if (!arrangeDraft) return;
    // Use the current rows (edits made while arranging win); anything added
    // while arranging stays on top, where it was created.
    const byId = new Map(moments.map((m) => [m.id, m]));
    const arranged = new Set(arrangeDraft.map((m) => m.id));
    const next = [
      ...moments.filter((m) => !arranged.has(m.id)),
      ...arrangeDraft.flatMap((m) => byId.get(m.id) ?? []),
    ];

    if (mode === "preview") {
      setMoments(next);
      setArrangeDraft(null);
      flashNotice("ok", "Order updated in local preview.");
      return;
    }

    setSaving(true);
    try {
      const res = await reorderStoryMomentsAction(next.map((m) => m.id));
      if (!res.ok) {
        flashNotice("err", res.error);
        return;
      }
      setMoments(next);
      setArrangeDraft(null);
      flashNotice("ok", "Story order saved. The homepage now shows this order.");
      router.refresh();
    } catch {
      flashNotice("err", "Failed to save the order. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const arrangeChanged =
    arrangeDraft !== null &&
    arrangeDraft.some((m, i) => m.id !== moments[i]?.id);

  const handleDeleteMoment = async (id: string) => {
    if (!window.confirm("Delete this Story moment?")) return;

    if (mode === "preview") {
      setMoments((prev) => prev.filter((m) => m.id !== id));
      if (momentDraft.id === id) openMomentDraft(EMPTY_MOMENT);
      return;
    }

    setSaving(true);
    try {
      const res = await deleteStoryMomentAction(id);
      if (!res.ok) {
        flashNotice("err", res.error);
        return;
      }
      setMoments((prev) => prev.filter((m) => m.id !== id));
      if (momentDraft.id === id) openMomentDraft(EMPTY_MOMENT);
      flashNotice("ok", "Moment deleted.");
      router.refresh();
    } catch {
      flashNotice("err", "Failed to delete moment. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="atelier-container py-10 md:py-14">
      {/* Studio Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-hairline">
        <div>
          <div className="flex items-center gap-3 font-mono text-xs">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-ink-secondary hover:text-accent transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Portfolio</span>
            </Link>
            <span className="text-ink-muted">/</span>
            <span className="text-accent uppercase tracking-[0.14em]">
              Studio Back-Office
            </span>
          </div>
          <h1 className="mt-2 text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-ink">
            Discourse &amp; Story Manager
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            className="flex items-center gap-1 p-1 border border-hairline bg-surface rounded-[2px]"
            role="tablist"
            aria-label="Studio sections"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "discourse"}
              onClick={() => setActiveTab("discourse")}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 font-mono text-xs uppercase tracking-[0.11em] rounded-[2px] transition-colors cursor-pointer ${
                activeTab === "discourse"
                  ? "bg-ink text-canvas font-medium"
                  : "text-ink-secondary hover:text-ink"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Discourse ({posts.length})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "story"}
              onClick={() => setActiveTab("story")}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 font-mono text-xs uppercase tracking-[0.11em] rounded-[2px] transition-colors cursor-pointer ${
                activeTab === "story"
                  ? "bg-ink text-canvas font-medium"
                  : "text-ink-secondary hover:text-ink"
              }`}
            >
              <Camera className="h-3.5 w-3.5" />
              <span>Story ({moments.length})</span>
            </button>
          </div>

          {mode === "live" ? (
            <form action={signOutStudioAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 h-9 px-3 border border-hairline-strong text-ink-secondary hover:text-ink font-mono text-[11px] uppercase tracking-[0.12em] rounded-[2px] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </form>
          ) : null}
        </div>
      </div>

      {/* Preview Mode Setup Banner (dev only) */}
      {mode === "preview" ? (
        <div className="mt-6 p-4 border border-dashed border-accent/55 bg-accent-soft/40 rounded-[2px] flex items-start gap-3">
          <Database className="h-4 w-4 text-accent mt-0.5 shrink-0" />
          <div className="text-xs leading-relaxed text-ink-secondary">
            <span className="text-ink font-medium">
              Local Development Preview (Supabase not connected).
            </span>{" "}
            Run <code className="font-mono text-ink">supabase/schema.sql</code>{" "}
            in Supabase and add{" "}
            <code className="font-mono text-ink">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
            &amp;{" "}
            <code className="font-mono text-ink">
              NEXT_PUBLIC_SUPABASE_ANON_KEY
            </code>{" "}
            to <code className="font-mono text-ink">.env.local</code> to enable
            live auth and storage. In production without Supabase keys,{" "}
            <code className="font-mono text-ink">/studio</code> fails closed.
          </div>
        </div>
      ) : null}

      {/* Toast Feedback */}
      {notice ? (
        <div
          role="status"
          aria-live="polite"
          className={`mt-5 px-4 py-3 border rounded-[2px] font-mono text-xs flex items-center gap-2 ${
            notice.tone === "ok"
              ? "border-live/40 bg-live/10 text-live"
              : "border-accent bg-accent-soft text-accent"
          }`}
        >
          <Check className="h-3.5 w-3.5 shrink-0" />
          <span>{notice.text}</span>
        </div>
      ) : null}

      {/* ================================================================= */}
      {/* TAB 1: DISCOURSE (TIPTAP RICH EDITOR)                             */}
      {/* ================================================================= */}
      {activeTab === "discourse" ? (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Posts Sidebar */}
          <aside className="lg:col-span-4 border border-hairline bg-surface rounded-[2px] overflow-hidden">
            <div className="px-4 py-3 border-b border-hairline bg-canvas/60 flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                All Notes
              </span>
              <button
                type="button"
                onClick={() => selectPost(EMPTY_POST)}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-ink text-canvas hover:bg-accent font-mono text-[10px] uppercase tracking-[0.12em] rounded-[2px] transition-colors cursor-pointer"
              >
                <Plus className="h-3 w-3" />
                <span>New</span>
              </button>
            </div>

            <div className="divide-y divide-hairline max-h-[600px] overflow-y-auto">
              {posts.length === 0 ? (
                <div className="p-6 text-center font-mono text-xs text-ink-muted">
                  No posts yet. Click New to write your first note.
                </div>
              ) : (
                posts.map((post) => {
                  const selected = postDraft.id === post.id;
                  return (
                    <button
                      key={post.id || post.slug}
                      type="button"
                      onClick={() => selectPost(post)}
                      className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                        selected
                          ? "bg-surface-elevated border-l-2 border-accent"
                          : "hover:bg-surface-elevated/50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em]">
                        <span className="text-ink-muted">{post.category}</span>
                        <span
                          className={
                            post.published ? "text-live" : "text-accent"
                          }
                        >
                          {post.published ? "Published" : "Draft"}
                        </span>
                      </div>
                      <div className="mt-1 text-sm font-medium text-ink line-clamp-1">
                        {post.title || "Untitled note"}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          {/* TipTap Composer */}
          <div className="lg:col-span-8 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label
                  htmlFor="post-title"
                  className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted mb-1.5"
                >
                  Title
                </label>
                <input
                  id="post-title"
                  type="text"
                  value={postDraft.title}
                  onChange={(e) =>
                    setPostDraft((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="Why diff-only syncing matters..."
                  className="w-full h-10 px-3 border border-hairline-strong bg-canvas text-sm text-ink rounded-[2px] focus:border-accent"
                />
              </div>

              <div>
                <label
                  htmlFor="post-category"
                  className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted mb-1.5"
                >
                  Category
                </label>
                <select
                  id="post-category"
                  value={postDraft.category}
                  onChange={(e) =>
                    setPostDraft((prev) => ({
                      ...prev,
                      category: e.target.value as DiscourseCategory,
                    }))
                  }
                  className="w-full h-10 px-3 border border-hairline-strong bg-canvas text-sm text-ink rounded-[2px] focus:border-accent"
                >
                  {DISCOURSE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label
                  htmlFor="post-excerpt"
                  className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted mb-1.5"
                >
                  Short Excerpt (shown on homepage list)
                </label>
                <input
                  id="post-excerpt"
                  type="text"
                  value={postDraft.excerpt}
                  onChange={(e) =>
                    setPostDraft((prev) => ({
                      ...prev,
                      excerpt: e.target.value,
                    }))
                  }
                  placeholder="One or two crisp sentences summarizing the idea..."
                  className="w-full h-10 px-3 border border-hairline-strong bg-canvas text-sm text-ink rounded-[2px] focus:border-accent"
                />
              </div>

              <div>
                <label
                  htmlFor="post-read-time"
                  className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted mb-1.5"
                >
                  Read Time
                </label>
                <input
                  id="post-read-time"
                  type="text"
                  value={postDraft.readTime}
                  onChange={(e) =>
                    setPostDraft((prev) => ({
                      ...prev,
                      readTime: e.target.value,
                    }))
                  }
                  placeholder="3 min"
                  className="w-full h-10 px-3 border border-hairline-strong bg-canvas font-mono text-xs text-ink rounded-[2px] focus:border-accent"
                />
              </div>
            </div>

            {/* Optional Slug & External Reference */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="post-slug"
                  className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted mb-1.5"
                >
                  Slug (Optional)
                </label>
                <input
                  id="post-slug"
                  type="text"
                  value={postDraft.slug}
                  onChange={(e) =>
                    setPostDraft((prev) => ({ ...prev, slug: e.target.value }))
                  }
                  placeholder="auto-from-title"
                  className="w-full h-10 px-3 border border-hairline-strong bg-canvas font-mono text-xs text-ink rounded-[2px] focus:border-accent"
                />
              </div>
              <div>
                <label
                  htmlFor="post-ext-label"
                  className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted mb-1.5"
                >
                  External Link Label
                </label>
                <input
                  id="post-ext-label"
                  type="text"
                  value={postDraft.externalLabel}
                  onChange={(e) =>
                    setPostDraft((prev) => ({
                      ...prev,
                      externalLabel: e.target.value,
                    }))
                  }
                  placeholder="View Repo / Thread"
                  className="w-full h-10 px-3 border border-hairline-strong bg-canvas text-xs text-ink rounded-[2px] focus:border-accent"
                />
              </div>
              <div>
                <label
                  htmlFor="post-ext-href"
                  className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted mb-1.5"
                >
                  External URL (https://)
                </label>
                <input
                  id="post-ext-href"
                  type="url"
                  value={postDraft.externalHref}
                  onChange={(e) =>
                    setPostDraft((prev) => ({
                      ...prev,
                      externalHref: e.target.value,
                    }))
                  }
                  placeholder="https://github.com/..."
                  className="w-full h-10 px-3 border border-hairline-strong bg-canvas font-mono text-xs text-ink rounded-[2px] focus:border-accent"
                />
              </div>
            </div>

            {/* Optional Cover Image */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                  Cover Image (Optional)
                </span>
                {postDraft.coverImageUrl ? (
                  <button
                    type="button"
                    onClick={() =>
                      setPostDraft((prev) => ({ ...prev, coverImageUrl: "" }))
                    }
                    className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted hover:text-accent cursor-pointer"
                  >
                    Remove Cover
                  </button>
                ) : null}
              </div>

              <input
                ref={coverInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                onChange={handleCoverImagePicked}
                className="hidden"
              />

              {postDraft.coverImageUrl ? (
                <div className="relative aspect-[21/8] border border-hairline-strong rounded-[2px] overflow-hidden bg-surface">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={postDraft.coverImageUrl}
                    alt={postDraft.title || "Post cover"}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => coverInputRef.current?.click()}
                    disabled={uploadingCover}
                    className="absolute bottom-2.5 right-2.5 px-3 py-1 bg-canvas/90 border border-hairline-strong hover:border-accent font-mono text-[10px] uppercase tracking-[0.12em] text-ink rounded-[2px] cursor-pointer"
                  >
                    {uploadingCover ? "Uploading..." : "Replace"}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => coverInputRef.current?.click()}
                  disabled={uploadingCover}
                  className="w-full py-3.5 px-4 border border-dashed border-hairline-strong hover:border-accent bg-surface/50 rounded-[2px] flex items-center justify-between gap-3 transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-secondary">
                    <Upload className="h-3.5 w-3.5 text-accent" />
                    <span>
                      {uploadingCover
                        ? "Uploading cover image..."
                        : "Upload optional cover banner"}
                    </span>
                  </span>
                  <span className="font-mono text-[10px] text-ink-muted">
                    Supabase Storage · 10 MB max
                  </span>
                </button>
              )}
            </div>

            {/* Keyed TipTap Rich Text Surface (isolated undo history per post) */}
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted mb-1.5">
                Content (TipTap Rich Editor)
              </span>
              <TipTapEditor
                key={editorSessionKey}
                initialValue={postDraft.contentHtml}
                onChange={(html) =>
                  setPostDraft((prev) => ({ ...prev, contentHtml: html }))
                }
                onUploadInlineImage={handleUploadInlineImage}
              />
            </div>

            {/* Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div>
                {postDraft.id ? (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleDeletePost(postDraft.id)}
                    className="inline-flex items-center gap-1.5 h-10 px-3.5 border border-hairline text-ink-muted hover:text-accent hover:border-accent font-mono text-xs uppercase tracking-[0.11em] rounded-[2px] transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSavePost(false)}
                  className="inline-flex items-center gap-2 h-10 px-4 border border-hairline-strong bg-surface hover:border-ink text-ink font-mono text-xs uppercase tracking-[0.12em] rounded-[2px] transition-colors cursor-pointer disabled:opacity-45"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Save Draft</span>
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSavePost(true)}
                  className="inline-flex items-center gap-2 h-10 px-5 bg-ink text-canvas hover:bg-accent font-mono text-xs uppercase tracking-[0.12em] font-medium rounded-[2px] transition-colors cursor-pointer disabled:opacity-45"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>{saving ? "Saving..." : "Publish Live"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* ================================================================= */}
      {/* TAB 2: STORY & MOMENTS PHOTO MANAGER                              */}
      {/* ================================================================= */}
      {activeTab === "story" ? (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Upload & Metadata Form */}
          <form
            onSubmit={handleSaveMoment}
            className="lg:col-span-5 border border-hairline bg-surface rounded-[2px] p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-accent">
                {momentDraft.id ? "Edit Moment" : "Add New Moment"}
              </h2>
              {momentDraft.id ? (
                <button
                  type="button"
                  onClick={() => openMomentDraft(EMPTY_MOMENT)}
                  className="font-mono text-[10px] uppercase text-ink-muted hover:text-ink cursor-pointer"
                >
                  Clear
                </button>
              ) : null}
            </div>

            {/* Media type */}
            <div
              role="radiogroup"
              aria-label="Moment media type"
              className="grid grid-cols-2 border border-hairline-strong rounded-[2px] overflow-hidden"
            >
              {(
                [
                  { value: "photo", label: "Photo", Icon: ImageIcon },
                  { value: "video", label: "YouTube Video", Icon: Film },
                ] as const
              ).map(({ value, label, Icon }) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={momentMedia === value}
                  onClick={() => setMomentMedia(value)}
                  className={`inline-flex items-center justify-center gap-2 h-9 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                    momentMedia === value
                      ? "bg-ink text-canvas"
                      : "bg-canvas text-ink-secondary hover:text-ink"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {/* Shared hidden input: the photo, or a video's custom cover */}
            <input
              ref={photoInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
              onChange={handleStoryPhotoPicked}
              className="hidden"
            />

            {momentMedia === "video" ? (
              videoColumnsMissing ? (
                <p className="border border-accent/50 bg-accent/5 p-3 font-mono text-[11px] leading-relaxed text-ink-secondary rounded-[2px]">
                  Video needs two new columns in Supabase. Run the
                  story_moments video migration from{" "}
                  <span className="text-ink">supabase/schema.sql</span> in the
                  SQL Editor, then reload Studio.
                </p>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="moment-video-url"
                      className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted mb-1"
                    >
                      YouTube Link
                    </label>
                    <input
                      id="moment-video-url"
                      type="url"
                      inputMode="url"
                      value={momentDraft.videoUrl}
                      onChange={(e) => handleVideoUrlChange(e.target.value)}
                      placeholder="https://youtu.be/… or youtube.com/shorts/…"
                      className="w-full h-9 px-2.5 border border-hairline-strong bg-canvas text-sm text-ink rounded-[2px]"
                    />
                    {momentDraft.videoUrl.trim() && !parsedVideo ? (
                      <p className="mt-1 font-mono text-[10px] text-accent">
                        Not a YouTube video link. Copy it from YouTube&apos;s
                        Share button.
                      </p>
                    ) : (
                      <p className="mt-1 font-mono text-[10px] text-ink-muted">
                        Upload as Unlisted, then paste the Share link.
                      </p>
                    )}
                  </div>

                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted mb-1">
                      Shape
                    </span>
                    <div
                      role="radiogroup"
                      aria-label="Video shape"
                      className="grid grid-cols-2 gap-2"
                    >
                      {(
                        [
                          { value: "landscape", label: "Landscape 16:9" },
                          { value: "portrait", label: "Portrait 9:16" },
                        ] as const
                      ).map(({ value, label }) => (
                        <button
                          key={value}
                          type="button"
                          role="radio"
                          aria-checked={momentDraft.videoOrientation === value}
                          onClick={() =>
                            setMomentDraft((prev) => ({
                              ...prev,
                              videoOrientation: value,
                            }))
                          }
                          className={`h-8 border font-mono text-[10px] uppercase tracking-[0.12em] rounded-[2px] transition-colors cursor-pointer ${
                            momentDraft.videoOrientation === value
                              ? "border-accent text-accent"
                              : "border-hairline-strong text-ink-secondary hover:text-ink"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Preview at the homepage card's 4:3 shape */}
                  <div className="relative aspect-[4/3] w-full border border-hairline-strong bg-drafting-grid rounded-[2px] overflow-hidden">
                    {parsedVideo ? (
                      <VideoThumbnail
                        youtubeId={parsedVideo.id}
                        orientation={momentDraft.videoOrientation}
                        coverUrl={momentDraft.imageUrl || null}
                        alt={momentDraft.title || "Video preview"}
                      />
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                        <Film className="h-5 w-5 text-accent" aria-hidden="true" />
                        <span>Paste a link to preview</span>
                      </div>
                    )}
                  </div>
                  <p className="font-mono text-[10px] text-ink-muted leading-relaxed">
                    Preview of the homepage card. If the picture looks
                    squashed or cropped wrong, switch the shape.
                  </p>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => photoInputRef.current?.click()}
                      disabled={uploadingPhoto}
                      className="inline-flex items-center gap-1.5 h-8 px-3 border border-hairline-strong text-ink-secondary hover:text-ink hover:border-ink font-mono text-[10px] uppercase tracking-[0.12em] rounded-[2px] transition-colors cursor-pointer disabled:opacity-45"
                    >
                      <Upload className="h-3 w-3" aria-hidden="true" />
                      <span>
                        {uploadingPhoto
                          ? "Uploading..."
                          : momentDraft.imageUrl
                            ? "Replace Cover"
                            : "Custom Cover (Optional)"}
                      </span>
                    </button>
                    {momentDraft.imageUrl ? (
                      <button
                        type="button"
                        onClick={() =>
                          setMomentDraft((prev) => ({ ...prev, imageUrl: "" }))
                        }
                        className="h-8 px-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted hover:text-accent cursor-pointer"
                      >
                        Use YouTube Thumbnail
                      </button>
                    ) : null}
                  </div>
                </div>
              )
            ) : (
              <div>
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  disabled={uploadingPhoto}
                  className="w-full aspect-[16/10] border border-dashed border-hairline-strong hover:border-accent bg-drafting-grid rounded-[2px] overflow-hidden relative flex flex-col items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {momentDraft.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={momentDraft.imageUrl}
                      alt={momentDraft.title || "Story preview"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <>
                      <Upload className="h-5 w-5 text-accent" />
                      <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink">
                        {uploadingPhoto ? "Uploading..." : "Click to upload photo"}
                      </span>
                      <span className="font-mono text-[10px] text-ink-muted">
                        JPG, PNG, WebP · up to 10 MB
                      </span>
                    </>
                  )}
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="moment-tag"
                  className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted mb-1"
                >
                  Tag
                </label>
                <select
                  id="moment-tag"
                  value={momentDraft.tag}
                  onChange={(e) =>
                    setMomentDraft((prev) => ({
                      ...prev,
                      tag: e.target.value as MomentEntry["tag"],
                    }))
                  }
                  className="w-full h-9 px-2.5 border border-hairline-strong bg-canvas text-xs text-ink rounded-[2px]"
                >
                  {MOMENT_TAGS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="moment-date"
                  className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted mb-1"
                >
                  Date
                </label>
                <input
                  id="moment-date"
                  type="text"
                  value={momentDraft.momentDate}
                  onChange={(e) =>
                    setMomentDraft((prev) => ({
                      ...prev,
                      momentDate: e.target.value,
                    }))
                  }
                  placeholder="Dec 2026"
                  className="w-full h-9 px-2.5 border border-hairline-strong bg-canvas text-xs text-ink rounded-[2px]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="moment-title"
                className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted mb-1"
              >
                Title
              </label>
              <input
                id="moment-title"
                type="text"
                required
                value={momentDraft.title}
                onChange={(e) =>
                  setMomentDraft((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="Shipping with the team in Lagos"
                className="w-full h-9 px-2.5 border border-hairline-strong bg-canvas text-sm text-ink rounded-[2px]"
              />
            </div>

            <div>
              <label
                htmlFor="moment-location"
                className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted mb-1"
              >
                Location
              </label>
              <input
                id="moment-location"
                type="text"
                value={momentDraft.location}
                onChange={(e) =>
                  setMomentDraft((prev) => ({
                    ...prev,
                    location: e.target.value,
                  }))
                }
                placeholder="Lagos, Nigeria"
                className="w-full h-9 px-2.5 border border-hairline-strong bg-canvas text-sm text-ink rounded-[2px]"
              />
            </div>

            <div>
              <label
                htmlFor="moment-caption"
                className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted mb-1"
              >
                Caption
              </label>
              <textarea
                id="moment-caption"
                rows={3}
                value={momentDraft.caption}
                onChange={(e) =>
                  setMomentDraft((prev) => ({
                    ...prev,
                    caption: e.target.value,
                  }))
                }
                placeholder="Short story behind this moment..."
                className="w-full px-2.5 py-2 border border-hairline-strong bg-canvas text-sm text-ink rounded-[2px]"
              />
            </div>

            <label
              htmlFor="moment-published"
              className="flex items-center gap-2.5 font-mono text-xs text-ink-secondary cursor-pointer"
            >
              <input
                id="moment-published"
                type="checkbox"
                checked={momentDraft.published}
                onChange={(e) =>
                  setMomentDraft((prev) => ({
                    ...prev,
                    published: e.target.checked,
                  }))
                }
                className="accent-accent h-4 w-4"
              />
              <span>Visible on public portfolio</span>
            </label>

            <button
              type="submit"
              disabled={saving || uploadingPhoto}
              className="w-full h-10 bg-ink text-canvas hover:bg-accent font-mono text-xs uppercase tracking-[0.13em] font-medium rounded-[2px] transition-colors cursor-pointer disabled:opacity-45"
            >
              {saving
                ? "Saving..."
                : momentDraft.id
                  ? "Update Moment"
                  : momentDraft.published
                    ? "Publish Moment"
                    : "Save Draft"}
            </button>
          </form>

          {/* Existing Moments Grid */}
          <div className="lg:col-span-7">
            {moments.length > 1 ? (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border border-hairline bg-surface/60 rounded-[2px] px-4 py-2.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.13em] text-ink-muted">
                  {arrangeDraft
                    ? "Drag the grip or use the arrows · top = first on homepage"
                    : `${moments.length} moments · shown in this order on the homepage`}
                </span>
                {arrangeDraft ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => setArrangeDraft(null)}
                      className="h-8 px-3 border border-hairline-strong text-ink-secondary hover:text-ink hover:border-ink font-mono text-[10px] uppercase tracking-[0.12em] rounded-[2px] transition-colors cursor-pointer disabled:opacity-45"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={saving || !arrangeChanged}
                      onClick={handleSaveArrangement}
                      className="inline-flex items-center gap-1.5 h-8 px-3.5 bg-ink text-canvas hover:bg-accent font-mono text-[10px] uppercase tracking-[0.12em] font-medium rounded-[2px] transition-colors cursor-pointer disabled:opacity-45 disabled:hover:bg-ink"
                    >
                      <Check className="h-3 w-3" aria-hidden="true" />
                      <span>{saving ? "Saving..." : "Save Order"}</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setArrangeDraft(moments)}
                    className="inline-flex items-center gap-1.5 h-8 px-3 border border-hairline-strong text-ink-secondary hover:text-accent hover:border-accent font-mono text-[10px] uppercase tracking-[0.12em] rounded-[2px] transition-colors cursor-pointer disabled:opacity-45"
                  >
                    <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                    <span>Arrange Order</span>
                  </button>
                )}
              </div>
            ) : null}

            {arrangeDraft ? (
              <MomentArrangeList
                items={arrangeDraft}
                onChange={setArrangeDraft}
                disabled={saving}
              />
            ) : moments.length === 0 ? (
              <div className="border border-dashed border-hairline-strong bg-surface/50 rounded-[2px] p-10 text-center font-mono text-xs text-ink-muted">
                No Story moments yet. Add your first photo or video on the left.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {moments.map((moment) => (
                  <div
                    key={moment.id}
                    className="border border-hairline bg-surface rounded-[2px] overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[16/10] bg-drafting-grid border-b border-hairline relative flex items-center justify-center overflow-hidden">
                      {parseYouTubeUrl(moment.videoUrl) ? (
                        <VideoThumbnail
                          youtubeId={parseYouTubeUrl(moment.videoUrl)!.id}
                          orientation={moment.videoOrientation}
                          coverUrl={moment.imageUrl || null}
                          alt={moment.title}
                          badgeSize="sm"
                        />
                      ) : moment.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={moment.imageUrl}
                          alt={moment.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                          No photo attached yet
                        </span>
                      )}
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em]">
                          <span className="text-accent">{moment.tag}</span>
                          <span
                            className={
                              moment.published ? "text-live" : "text-ink-muted"
                            }
                          >
                            {moment.published ? moment.momentDate : "Draft"}
                          </span>
                        </div>
                        <h3 className="mt-1 text-sm font-medium text-ink">
                          {moment.title}
                        </h3>
                        <p className="mt-1 text-xs text-ink-secondary line-clamp-2">
                          {moment.caption}
                        </p>
                      </div>

                      <div className="pt-2.5 border-t border-hairline flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em]">
                        <button
                          type="button"
                          onClick={() => openMomentDraft(moment)}
                          className="text-ink-secondary hover:text-accent cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMoment(moment.id)}
                          className="text-ink-muted hover:text-accent cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
