import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getStudioAdminEmail } from "@/lib/supabase/config";

const ALLOWED_OTP_TYPES = new Set<EmailOtpType>(["email", "magiclink"]);

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const tokenHash = requestUrl.searchParams.get("token_hash");
  const rawType = requestUrl.searchParams.get("type") as EmailOtpType | null;

  const studioUrl = new URL("/studio", requestUrl.origin);

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    studioUrl.searchParams.set("auth_error", "not_configured");
    return NextResponse.redirect(studioUrl);
  }

  let authError = false;

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) authError = true;
  } else if (tokenHash && rawType && ALLOWED_OTP_TYPES.has(rawType)) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: rawType,
    });
    if (error) authError = true;
  } else {
    authError = true;
  }

  if (authError) {
    studioUrl.searchParams.set("auth_error", "link_expired");
    return NextResponse.redirect(studioUrl);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || user.email?.toLowerCase() !== getStudioAdminEmail()) {
    await supabase.auth.signOut();
    studioUrl.searchParams.set("auth_error", "unauthorized");
    return NextResponse.redirect(studioUrl);
  }

  return NextResponse.redirect(studioUrl);
}
