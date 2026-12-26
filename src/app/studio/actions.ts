"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getStudioAdminEmail, MEDIA_BUCKET } from "@/lib/supabase/config";
import { sanitizeDiscourseHtml } from "@/lib/sanitize";
import {
  extractStoragePathFromPublicUrl,
  getStudioMagicLinkRedirectUrl,
  sanitizeHttpUrl,
  sanitizeMediaUrl,
} from "@/lib/urls";
import type { DiscourseCategory } from "@/data/discourse";
import type { MomentEntry } from "@/data/moments";

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

async function requireStudioAdmin() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { ok: false as const, error: "Supabase is not configured." };
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user || user.email?.toLowerCase() !== getStudioAdminEmail()) {
    return {
      ok: false as const,
      error: "Unauthorized: sign in with the authorized studio email.",
    };
  }

  return { ok: true as const, supabase };
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 72);
}

/**
 * Sends a configurable Magic Link strictly on the server so the admin email is
 * never exposed to clients and unauthorized emails cannot create accounts.
 * Returns structured results instead of throwing (prevents Next.js production #441 masking).
 */
export async function requestStudioMagicLinkAction(
  email: string
): Promise<ActionResult<{ message: string }>> {
  const normalized = email.trim().toLowerCase();
  const genericMessage =
    "If this email is authorized, a sign-in link has been sent to your inbox.";

  if (!normalized || normalized !== getStudioAdminEmail()) {
    return { ok: true, data: { message: genericMessage } };
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return { ok: false, error: "Supabase is not configured." };
    }

    const headerStore = await headers();
    const origin = headerStore.get("origin");
    const host =
      headerStore.get("x-forwarded-host") ?? headerStore.get("host");
    const emailRedirectTo = getStudioMagicLinkRedirectUrl(origin, host);

    const { error } = await supabase.auth.signInWithOtp({
      email: normalized,
      options: {
        shouldCreateUser: false,
        emailRedirectTo,
      },
    });

    if (error) {
      console.error("[studio:magic-link]", {
        message: error.message,
        status: error.status,
        code: error.code,
        emailRedirectTo,
      });

      const lower = error.message.toLowerCase();
      if (lower.includes("signups not allowed")) {
        return {
          ok: false,
          error:
            "Owner account not found in Supabase Auth. Create your user once in Supabase Dashboard → Authentication → Users (Auto Confirm checked).",
        };
      }
      if (lower.includes("rate limit") || error.status === 429) {
        return {
          ok: false,
          error:
            "Too many sign-in emails requested recently. Wait a minute and try again.",
        };
      }
      return {
        ok: false,
        error: `Could not send sign-in link (${error.message}). Check Supabase Auth redirect URLs allowlist for ${emailRedirectTo}.`,
      };
    }

    return { ok: true, data: { message: genericMessage } };
  } catch (err) {
    console.error("[studio:magic-link] unexpected error:", err);
    return {
      ok: false,
      error: "Unexpected error requesting sign-in link. Check server logs.",
    };
  }
}

export interface SaveDiscoursePayload {
  id?: string;
  slug?: string;
  title: string;
  category: DiscourseCategory;
  excerpt: string;
  contentHtml: string;
  coverImageUrl?: string | null;
  readTime: string;
  published: boolean;
  externalLabel?: string;
  externalHref?: string;
}

export async function saveDiscoursePostAction(
  payload: SaveDiscoursePayload
): Promise<ActionResult<Record<string, unknown>>> {
  const auth = await requireStudioAdmin();
  if (!auth.ok) return auth;
  const { supabase } = auth;

  const title = payload.title.trim();
  if (!title) return { ok: false, error: "Title is required." };

  const baseSlug = slugify(payload.slug?.trim() || title);
  if (!baseSlug) {
    return { ok: false, error: "A valid slug could not be generated." };
  }

  const safeCover = payload.coverImageUrl?.trim()
    ? sanitizeMediaUrl(payload.coverImageUrl)
    : null;
  if (payload.coverImageUrl?.trim() && !safeCover) {
    return {
      ok: false,
      error: "Cover image must be a valid portfolio media URL.",
    };
  }

  const safeExternalHref = payload.externalHref?.trim()
    ? sanitizeHttpUrl(payload.externalHref)
    : null;
  if (payload.externalHref?.trim() && !safeExternalHref) {
    return {
      ok: false,
      error: "External link must start with https:// or http://.",
    };
  }

  let finalSlug = baseSlug;
  const { data: existingSlug } = await supabase
    .from("discourse_posts")
    .select("id")
    .eq("slug", finalSlug)
    .maybeSingle();

  if (existingSlug && existingSlug.id !== payload.id) {
    finalSlug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;
  }

  const cleanHtml = sanitizeDiscourseHtml(payload.contentHtml || "");
  const record = {
    slug: finalSlug,
    title,
    category: payload.category,
    excerpt: payload.excerpt.trim(),
    content_html: cleanHtml,
    cover_image_url: safeCover,
    read_time: payload.readTime.trim() || "3 min",
    published: Boolean(payload.published),
    external_label: safeExternalHref
      ? payload.externalLabel?.trim() || "Read more"
      : null,
    external_href: safeExternalHref,
    updated_at: new Date().toISOString(),
  };

  if (payload.id) {
    const { data, error } = await supabase
      .from("discourse_posts")
      .update(record)
      .eq("id", payload.id)
      .select()
      .single();

    if (error || !data) {
      return { ok: false, error: error?.message || "Failed to update post." };
    }
    revalidatePath("/");
    revalidatePath("/studio");
    return { ok: true, data };
  }

  const { data, error } = await supabase
    .from("discourse_posts")
    .insert(record)
    .select()
    .single();

  if (error || !data) {
    return { ok: false, error: error?.message || "Failed to create post." };
  }
  revalidatePath("/");
  revalidatePath("/studio");
  return { ok: true, data };
}

export async function deleteDiscoursePostAction(
  id: string
): Promise<ActionResult<{ deleted: true }>> {
  const auth = await requireStudioAdmin();
  if (!auth.ok) return auth;
  const { supabase } = auth;

  const { data: existing } = await supabase
    .from("discourse_posts")
    .select("cover_image_url")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase
    .from("discourse_posts")
    .delete()
    .eq("id", id);

  if (error) return { ok: false, error: error.message };

  const storagePath = extractStoragePathFromPublicUrl(
    existing?.cover_image_url as string | null
  );
  if (storagePath) {
    await supabase.storage.from(MEDIA_BUCKET).remove([storagePath]);
  }

  revalidatePath("/");
  revalidatePath("/studio");
  return { ok: true, data: { deleted: true } };
}

export interface SaveMomentPayload {
  id?: string;
  tag: MomentEntry["tag"];
  title: string;
  location: string;
  momentDate: string;
  caption: string;
  imageUrl?: string | null;
  published: boolean;
}

export async function saveStoryMomentAction(
  payload: SaveMomentPayload
): Promise<ActionResult<Record<string, unknown>>> {
  const auth = await requireStudioAdmin();
  if (!auth.ok) return auth;
  const { supabase } = auth;

  const title = payload.title.trim();
  if (!title) return { ok: false, error: "Title is required." };

  const safeImageUrl = payload.imageUrl?.trim()
    ? sanitizeMediaUrl(payload.imageUrl)
    : null;
  if (payload.imageUrl?.trim() && !safeImageUrl) {
    return {
      ok: false,
      error: "Photo URL must be a valid Supabase Storage media URL.",
    };
  }

  const record = {
    tag: payload.tag,
    title,
    location: payload.location.trim() || "Lagos, Nigeria",
    moment_date: payload.momentDate.trim() || "2026",
    caption: payload.caption.trim(),
    image_url: safeImageUrl,
    published: Boolean(payload.published),
  };

  if (payload.id) {
    const { data, error } = await supabase
      .from("story_moments")
      .update(record)
      .eq("id", payload.id)
      .select()
      .single();

    if (error || !data) {
      return { ok: false, error: error?.message || "Failed to update moment." };
    }
    revalidatePath("/");
    revalidatePath("/studio");
    return { ok: true, data };
  }

  const { data, error } = await supabase
    .from("story_moments")
    .insert(record)
    .select()
    .single();

  if (error || !data) {
    return { ok: false, error: error?.message || "Failed to create moment." };
  }
  revalidatePath("/");
  revalidatePath("/studio");
  return { ok: true, data };
}

export async function deleteStoryMomentAction(
  id: string
): Promise<ActionResult<{ deleted: true }>> {
  const auth = await requireStudioAdmin();
  if (!auth.ok) return auth;
  const { supabase } = auth;

  const { data: existing } = await supabase
    .from("story_moments")
    .select("image_url")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("story_moments").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  const storagePath = extractStoragePathFromPublicUrl(
    existing?.image_url as string | null
  );
  if (storagePath) {
    await supabase.storage.from(MEDIA_BUCKET).remove([storagePath]);
  }

  revalidatePath("/");
  revalidatePath("/studio");
  return { ok: true, data: { deleted: true } };
}

export async function createSignedImageUploadAction(input: {
  folder: "discourse" | "moments";
  contentType: string;
  size: number;
}): Promise<ActionResult<{ path: string; token: string; publicUrl: string }>> {
  const auth = await requireStudioAdmin();
  if (!auth.ok) return auth;
  const { supabase } = auth;

  const ext = MIME_TO_EXT[input.contentType];
  if (!ext) {
    return {
      ok: false,
      error: "Unsupported format. Use JPG, PNG, WebP, AVIF, or GIF.",
    };
  }

  if (
    !Number.isFinite(input.size) ||
    input.size <= 0 ||
    input.size > MAX_UPLOAD_BYTES
  ) {
    return { ok: false, error: "Image must be between 1 byte and 10 MB." };
  }

  const folder = input.folder === "discourse" ? "discourse" : "moments";
  const path = `${folder}/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 10)}.${ext}`;

  const { data, error } = await supabase.storage
    .from(MEDIA_BUCKET)
    .createSignedUploadUrl(path);

  if (error || !data) {
    return {
      ok: false,
      error: error?.message || "Failed to prepare upload URL.",
    };
  }

  const { data: publicData } = supabase.storage
    .from(MEDIA_BUCKET)
    .getPublicUrl(path);

  return {
    ok: true,
    data: {
      path,
      token: data.token,
      publicUrl: publicData.publicUrl,
    },
  };
}

export async function signOutStudioAction() {
  const supabase = await createServerSupabaseClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  revalidatePath("/studio");
}
