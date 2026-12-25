"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Lock, LogOut, Mail } from "lucide-react";
import {
  requestStudioOtpAction,
  signOutStudioAction,
  verifyStudioOtpAction,
} from "@/app/studio/actions";

export function StudioAuthGate({
  unauthorizedEmail,
}: {
  unauthorizedEmail?: string | null;
}) {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [code, setCode] = React.useState("");
  const [step, setStep] = React.useState<"email" | "code">("email");
  const [loading, setLoading] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    setLoading(true);
    try {
      const res = await requestStudioOtpAction(email);
      setStep("code");
      setMessage(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send code.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    setLoading(true);
    try {
      await verifyStudioOtpAction(email, code);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed.");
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
          ) : (
            <>
              <div>
                <h1 className="text-xl font-medium tracking-[-0.02em] text-ink">
                  Sign in to back-office
                </h1>
                <p className="mt-1.5 text-sm text-ink-secondary">
                  Publish Discourse essays and upload Story moments directly to
                  your live portfolio.
                </p>
              </div>

              {step === "email" ? (
                <form onSubmit={handleSendCode} className="space-y-4">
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
                    {loading ? "Sending code..." : "Send Sign-In Code"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyCode} className="space-y-4">
                  <div>
                    <label
                      htmlFor="studio-code"
                      className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted mb-1.5"
                    >
                      6-Digit Code
                    </label>
                    <div className="flex items-center gap-2 border border-hairline-strong bg-canvas px-3 py-2.5 rounded-[2px]">
                      <KeyRound className="h-4 w-4 text-accent shrink-0" />
                      <input
                        id="studio-code"
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        required
                        placeholder="123456"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        className="w-full bg-transparent font-mono text-sm tracking-[0.2em] text-ink focus:outline-none focus-visible:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setStep("email")}
                      className="h-11 px-4 border border-hairline-strong text-ink-secondary hover:text-ink font-mono text-xs uppercase tracking-[0.12em] rounded-[2px] cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 h-11 bg-ink text-canvas hover:bg-accent font-mono text-xs uppercase tracking-[0.13em] font-medium rounded-[2px] transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {loading ? "Verifying..." : "Enter Studio"}
                    </button>
                  </div>
                </form>
              )}

              {message ? (
                <p className="font-mono text-xs text-live">{message}</p>
              ) : null}
              {error ? (
                <p className="font-mono text-xs text-accent">{error}</p>
              ) : null}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
