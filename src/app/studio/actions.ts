"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getStudioAdminEmail, MEDIA_BUCKET } from "@/lib/supabase/config";
import { sanitizeDiscourseHtml } from "@/lib/sanitize";
import {
  extractStoragePathFromPublicUrl,
  sanitizeHttpUrl,
  sanitizeMediaUrl,
} from "@/lib/urls";
import type { DiscourseCategory } from "@/data/discourse";
import type { MomentEntry } from "@/data/moments";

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
    throw new Error("Supabase is not configured.");
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user || user.email?.toLowerCase() !== getStudioAdminEmail()) {
    throw new Error("Unauthorized: sign in with the authorized studio email.");
  }

  return supabase;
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
 * Initiates Email OTP sign-in strictly on the server so admin email is never exposed to clients
 * and unauthorized emails cannot create new Supabase accounts.
 */
export async function requestStudioOtpAction(email: string) {
  const normalized = email.trim().toLowerCase();
  const genericResponse = {
    sent: true,
    message: "If this email is authorized, a 6-digit code has been sent.",
  };

  if (!normalized || normalized !== getStudioAdminEmail()) {
    return genericResponse;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const { error } = await supabase.auth.signInWithOtp({
    email: normalized,
    options: { shouldCreateUser: false },
  });

  if (error) {
    throw new Error(
      "Unable to send sign-in code. Confirm the owner account exists in Supabase Auth."
    );
  }

  return genericResponse;
}

export async function verifyStudioOtpAction(email: string, token: string) {
  const normalized = email.trim().toLowerCase();
  if (!normalized || normalized !== getStudioAdminEmail()) {
    throw new Error("Invalid or unauthorized credentials.");
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const { error } = await supabase.auth.verifyOtp({
    email: normalized,
    token: token.trim(),
    type: "email",
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/studio");
  return { ok: true };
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

export async function saveDiscoursePostAction(payload: SaveDiscoursePayload) {
  const supabase = await requireStudioAdmin();

  const title = payload.title.trim();
  if (!title) throw new Error("Title is required.");

  const baseSlug = slugify(payload.slug?.trim() || title);
  if (!baseSlug) throw new Error("A valid slug could not be generated.");

  const safeCover = payload.coverImageUrl?.trim()
    ? sanitizeMediaUrl(payload.coverImageUrl)
    : null;
  if (payload.coverImageUrl?.trim() && !safeCover) {
    throw new Error("Cover image must be a valid portfolio media URL.");
  }

  const safeExternalHref = payload.externalHref?.trim()
    ? sanitizeHttpUrl(payload.externalHref)
    : null;
  if (payload.externalHref?.trim() && !safeExternalHref) {
    throw new Error("External link must start with https:// or http://.");
  }

  // Ensure slug uniqueness when inserting or renaming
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
    external_label: safeExternalHref ? payload.externalLabel?.trim() || "Read more" : null,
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

    if (error) throw new Error(error.message);
    revalidatePath("/");
    revalidatePath("/studio");
    return data;
  }

  const { data, error } = await supabase
    .from("discourse_posts")
    .insert(record)
    .select()
    .single();

  if (error) throw new Error(error.message);
  revalidatePath("/");
  revalidatePath("/studio");
  return data;
}

export async function deleteDiscoursePostAction(id: string) {
  const supabase = await requireStudioAdmin();

  const { data: existing } = await supabase
    .from("discourse_posts")
    .select("cover_image_url")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase
    .from("discourse_posts")
    .delete()
    .eq("id", id);

  if (error) throw new Error(error.message);

  const storagePath = extractStoragePathFromPublicUrl(
    existing?.cover_image_url as string | null
  );
  if (storagePath) {
    await supabase.storage.from(MEDIA_BUCKET).remove([storagePath]);
  }

  revalidatePath("/");
  revalidatePath("/studio");
  return { deleted: true };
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

export async function saveStoryMomentAction(payload: SaveMomentPayload) {
  const supabase = await requireStudioAdmin();

  const title = payload.title.trim();
  if (!title) throw new Error("Title is required.");

  const safeImageUrl = payload.imageUrl?.trim()
    ? sanitizeMediaUrl(payload.imageUrl)
    : null;
  if (payload.imageUrl?.trim() && !safeImageUrl) {
    throw new Error("Photo URL must be a valid Supabase Storage media URL.");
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

    if (error) throw new Error(error.message);
    revalidatePath("/");
    revalidatePath("/studio");
    return data;
  }

  const { data, error } = await supabase
    .from("story_moments")
    .insert(record)
    .select()
    .single();

  if (error) throw new Error(error.message);
  revalidatePath("/");
  revalidatePath("/studio");
  return data;
}

export async function deleteStoryMomentAction(id: string) {
  const supabase = await requireStudioAdmin();

  const { data: existing } = await supabase
    .from("story_moments")
    .select("image_url")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("story_moments").delete().eq("id", id);
  if (error) throw new Error(error.message);

  const storagePath = extractStoragePathFromPublicUrl(
    existing?.image_url as string | null
  );
  if (storagePath) {
    await supabase.storage.from(MEDIA_BUCKET).remove([storagePath]);
  }

  revalidatePath("/");
  revalidatePath("/studio");
  return { deleted: true };
}

/**
 * Generates a short-lived signed upload URL so images up to 10 MB upload directly
 * from the browser to Supabase Storage without hitting Next.js 1 MB / Vercel 4.5 MB
 * serverless function body limits.
 */
export async function createSignedImageUploadAction(input: {
  folder: "discourse" | "moments";
  contentType: string;
  size: number;
}) {
  const supabase = await requireStudioAdmin();

  const ext = MIME_TO_EXT[input.contentType];
  if (!ext) {
    throw new Error("Unsupported format. Use JPG, PNG, WebP, AVIF, or GIF.");
  }

  if (!Number.isFinite(input.size) || input.size <= 0 || input.size > MAX_UPLOAD_BYTES) {
    throw new Error("Image must be between 1 byte and 10 MB.");
  }

  const folder = input.folder === "discourse" ? "discourse" : "moments";
  const path = `${folder}/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 10)}.${ext}`;

  const { data, error } = await supabase.storage
    .from(MEDIA_BUCKET)
    .createSignedUploadUrl(path);

  if (error || !data) {
    throw new Error(error?.message || "Failed to prepare upload URL.");
  }

  const { data: publicData } = supabase.storage
    .from(MEDIA_BUCKET)
    .getPublicUrl(path);

  return {
    path,
    token: data.token,
    publicUrl: publicData.publicUrl,
  };
}

export async function signOutStudioAction() {
  const supabase = await createServerSupabaseClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  revalidatePath("/studio");
}
