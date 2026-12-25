export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function getStudioAdminEmail(): string {
  return (
    process.env.STUDIO_ADMIN_EMAIL ?? "unegbuclinton5@gmail.com"
  ).toLowerCase();
}

export const MEDIA_BUCKET = "portfolio-media";
