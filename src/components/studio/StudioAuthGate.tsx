"use client";

import * as React from "react";
import { CheckCircle2, Lock, LogOut, Mail } from "lucide-react";
import {
  requestStudioMagicLinkAction,
  signOutStudioAction,
} from "@/app/studio/actions";

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  link_expired:
    "That sign-in link has expired or was already used. Request a fresh link below.",
  unauthorized: "That account is not authorized to access Studio.",
  not_configured: "Supabase authentication is not configured.",
};

export function StudioAuthGate({
  unauthorizedEmail,
  authError,
}: {
  unauthorizedEmail?: string | null;
  authError?: string | null;
}) {
  const [email, setEmail] = React.useState("");
  const [sent, setSent] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(
    authError ? AUTH_ERROR_MESSAGES[authError] ?? "Sign-in failed." : null
  );

  const handleSendLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    setLoading(true);
    try {
      const res = await requestStudioMagicLinkAction(email);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setSent(true);
      setMessage(res.data.message);
    } catch {
      setError(
        "The server failed to process the request. Please try again, or check the server logs."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="atelier-container py-20 md:py-28 flex justify-center">
      <div className="w-full max-w-md border border-hairline-strong bg-surface rounded-[2px] overflow-hidden">
        <div className="px-6 py-4 border-b border-hairline bg-canvas/70 flex items-center justify-between">
          <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-accent">
            <Lock className="h-3.5 w-3.5" />
            <span>Clinton Studio</span>
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
            Owner Only
          </span>
        </div>

        <div className="p-6 space-y-5">
          {unauthorizedEmail ? (
            <div className="space-y-4">
              <h1 className="text-xl font-medium tracking-[-0.02em] text-ink">
                Account not authorized
              </h1>
              <p className="text-sm text-ink-secondary leading-relaxed">
                Signed in as{" "}
                <span className="font-mono text-ink">{unauthorizedEmail}</span>,
                which does not have Studio access. Sign out and sign in with the
                owner account.
              </p>
              <form action={signOutStudioAction}>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 w-full h-11 bg-ink text-canvas hover:bg-accent font-mono text-xs uppercase tracking-[0.13em] font-medium rounded-[2px] transition-colors cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </form>
            </div>
          ) : sent ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2.5 text-live font-mono text-xs uppercase tracking-[0.13em]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Check your inbox</span>
              </div>
              <p className="text-sm text-ink-secondary leading-relaxed">
                {message} Click the link in your email to open Studio directly.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setMessage(null);
                  setError(null);
                }}
                className="w-full h-10 border border-hairline-strong text-ink-secondary hover:text-ink hover:border-ink font-mono text-xs uppercase tracking-[0.12em] rounded-[2px] transition-colors cursor-pointer"
              >
                Send Another Link
              </button>
            </div>
          ) : (
            <>
              <div>
                <h1 className="text-xl font-medium tracking-[-0.02em] text-ink">
                  Sign in to back-office
                </h1>
                <p className="mt-1.5 text-sm text-ink-secondary">
                  Enter the owner email to receive a one-click sign-in link for
                  Discourse and Story management.
                </p>
              </div>

              <form onSubmit={handleSendLink} className="space-y-4">
                <div>
                  <label
                    htmlFor="studio-email"
                    className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted mb-1.5"
                  >
                    Authorized Email
                  </label>
                  <div className="flex items-center gap-2 border border-hairline-strong bg-canvas px-3 py-2.5 rounded-[2px]">
                    <Mail className="h-4 w-4 text-ink-muted shrink-0" />
                    <input
                      id="studio-email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none focus-visible:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 bg-ink text-canvas hover:bg-accent font-mono text-xs uppercase tracking-[0.13em] font-medium rounded-[2px] transition-colors cursor-pointer disabled:opacity-50"
                >
                  {loading ? "Sending link..." : "Send Sign-In Link"}
                </button>
              </form>

              {error ? (
                <p className="font-mono text-xs text-accent leading-relaxed">
                  {error}
                </p>
              ) : null}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
