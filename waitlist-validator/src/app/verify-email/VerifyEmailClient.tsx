"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { applyActionCode, sendEmailVerification } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { SAMEFACE_BRAND } from "@/config/sameface";
import { useAuth } from "@/context/AuthContext";
import * as Sentry from "@sentry/nextjs";


export default function VerifyEmailClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, profile } = useAuth();

  const oobCode = searchParams.get("oobCode") || "";
  const paramEmail = searchParams.get("email") || "";
  const targetEmail = user?.email || paramEmail || "your email address";

  const [loading, setLoading] = useState(Boolean(oobCode));
  const [verified, setVerified] = useState(Boolean(user?.emailVerified));
  const [error, setError] = useState("");
  const [resending, setResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [countdown, setCountdown] = useState(0);

  // If oobCode is present in URL, verify it automatically
  useEffect(() => {
    if (!oobCode) return;

    const verifyCode = async () => {
      try {
        await applyActionCode(auth, oobCode);
        setVerified(true);
        if (user) {
          await user.reload();
        }
      } catch (err: any) {
        Sentry.captureException(err);
        if (err.code === "auth/invalid-action-code") {
          setError("This verification link has expired or has already been used.");
        } else {
          setError(err.message || "Failed to verify email address.");
        }
      } finally {
        setLoading(false);
      }
    };

    verifyCode();
  }, [oobCode, user]);

  // Check if user is already verified
  useEffect(() => {
    if (user?.emailVerified) {
      setVerified(true);
    }
  }, [user]);

  // Countdown timer for resend
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  // Resend verification email
  const handleResend = async () => {
    if (countdown > 0) return;
    setResending(true);
    setResendSuccess(false);
    setError("");

    try {
      if (user) {
        await sendEmailVerification(user);
      } else {
        await fetch("/api/auth/resend-verification", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: targetEmail }),
        });
      }
      setResendSuccess(true);
      setCountdown(45);
    } catch (err: any) {
      setError(err.message || "Failed to resend verification link.");
    } finally {
      setResending(false);
    }
  };

  // Check status manually
  const handleCheckStatus = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    await user.reload();
    if (user.emailVerified) {
      setVerified(true);
    } else {
      setError("Email not verified yet. Please click the link sent to your inbox.");
    }
  };

  return (
    <div className="min-h-screen bg-[#080612] text-white flex flex-col selection:bg-[#6C4DFF]/40 selection:text-white">
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[650px] h-[380px] bg-gradient-to-b from-[#6C4DFF]/20 via-[#FF5C93]/10 to-transparent blur-[120px] rounded-full" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: "radial-gradient(rgba(108,77,255,0.7) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
      </div>

      {/* Top Header */}
      <header className="relative z-20 flex items-center justify-between px-6 py-5 border-b border-white/8 backdrop-blur-md bg-[#080612]/60">
        <Link href="/newhomepage" className="flex items-center gap-3 group">
          <div className="relative w-9 h-9 rounded-2xl overflow-hidden flex items-center justify-center bg-[#6C4DFF] shadow-[0_0_20px_rgba(108,77,255,0.5)] group-hover:scale-105 transition-transform">
            <img
              src={SAMEFACE_BRAND.logo}
              alt={SAMEFACE_BRAND.name}
              className="w-full h-full object-contain p-1"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-heading font-black text-lg tracking-tight text-white leading-none">
              {SAMEFACE_BRAND.name}
            </span>
            <span className="text-[9px] font-bold font-heading text-[#FFC83D] tracking-widest uppercase">
              Creator Studio
            </span>
          </div>
        </Link>

        <Link
          href="/dashboard"
          className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-heading font-bold transition-all"
        >
          Studio Dashboard →
        </Link>
      </header>

      {/* Main Container */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-16">
        <div className="w-full max-w-md">

          <div className="glass-dark rounded-3xl border border-white/10 p-7 sm:p-9 shadow-2xl relative overflow-hidden text-center">
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#6C4DFF]/20 blur-3xl rounded-full pointer-events-none" />

            {/* ─── STATE 1: LOADING VERIFICATION ─── */}
            {loading && (
              <div className="py-8 space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#6C4DFF] to-[#FF5C93] flex items-center justify-center p-2.5 mx-auto animate-pulse shadow-[0_0_30px_rgba(108,77,255,0.5)]">
                  <img src={SAMEFACE_BRAND.logo} alt="Loading" className="w-full h-full object-contain" />
                </div>
                <h3 className="text-xl font-heading font-bold text-white">
                  Verifying Your Email...
                </h3>
                <p className="text-xs text-white/40 font-mono">
                  Applying cryptographic action code to your account
                </p>
              </div>
            )}

            {/* ─── STATE 2: VERIFIED CELEBRATION ─── */}
            {!loading && verified && (
              <div className="py-4 space-y-5">
                <div className="relative mx-auto w-20 h-20">
                  <div className="absolute inset-0 rounded-full bg-emerald-500/30 blur-2xl animate-pulse" />
                  <div className="relative w-full h-full rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-4xl shadow-[0_0_30px_rgba(52,211,153,0.5)]">
                    🎉
                  </div>
                </div>

                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-heading font-bold">
                  ✓ Email Verified &amp; Activated
                </div>

                <h2 className="text-2xl sm:text-3xl font-black font-heading text-white">
                  You&apos;re All Set!
                </h2>
                <p className="text-xs sm:text-sm font-body text-white/60 max-w-sm mx-auto leading-relaxed">
                  Your creator studio identity has been authenticated. You now have full access to Character Lock™ and video rendering.
                </p>

                {/* Reward Card */}
                <div className="p-4 rounded-2xl border border-[#FFC83D]/30 bg-[#FFC83D]/10 flex items-center justify-between text-left">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">⚡</span>
                    <div>
                      <div className="text-[10px] font-heading font-bold text-[#FFC83D] uppercase">Unlocked</div>
                      <div className="text-sm font-heading font-black text-white">1,000 Studio Credits</div>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FFC83D] text-black text-[10px] font-bold font-mono">
                    ACTIVE
                  </span>
                </div>

                <div className="pt-3">
                  <Link
                    href="/dashboard"
                    className="btn-enterprise inline-flex items-center justify-center gap-2 w-full py-4 rounded-2xl bg-gradient-to-r from-[#6C4DFF] via-[#7d5dfc] to-[#FF5C93] hover:brightness-110 text-white font-heading font-black text-sm shadow-[0_0_24px_rgba(108,77,255,0.5)]"
                  >
                    <span>Launch Studio Dashboard 🚀</span>
                  </Link>
                </div>
              </div>
            )}

            {/* ─── STATE 3: PENDING VERIFICATION ─── */}
            {!loading && !verified && (
              <div className="py-4 space-y-5">
                <div className="relative mx-auto w-20 h-20">
                  <div className="absolute inset-0 rounded-full bg-[#6C4DFF]/25 blur-2xl animate-pulse" />
                  <div className="relative w-full h-full rounded-3xl bg-[#6C4DFF]/15 border-2 border-[#6C4DFF]/40 flex items-center justify-center text-4xl shadow-[0_0_30px_rgba(108,77,255,0.4)]">
                    ✉️
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#6C4DFF]/15 border border-[#6C4DFF]/30 text-[#a78bff] text-xs font-heading font-bold">
                  <span>🔒</span>
                  <span>Action Required</span>
                </div>

                <h2 className="text-2xl font-black font-heading text-white">
                  Verify Your Email Address
                </h2>

                <p className="text-xs sm:text-sm font-body text-white/60 leading-relaxed max-w-sm mx-auto">
                  We sent a confirmation link to <br />
                  <strong className="text-white font-mono break-all">{targetEmail}</strong>.
                  Click the link to activate your studio account and claim your 1,000 credits.
                </p>

                {/* Resend success notice */}
                {resendSuccess && (
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-heading font-bold">
                    ✓ New verification link dispatched! Check your inbox and spam folder.
                  </div>
                )}

                {/* Error notice */}
                {error && (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-heading font-bold">
                    ⚠️ {error}
                  </div>
                )}

                <div className="pt-2 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={handleCheckStatus}
                    className="btn-enterprise w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#6C4DFF] to-[#8b6fff] hover:from-[#7c5fff] hover:to-[#9b7fff] text-white font-heading font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(108,77,255,0.4)]"
                  >
                    <span>I&apos;ve Verified — Check Status ↻</span>
                  </button>

                  <button
                    type="button"
                    disabled={resending || countdown > 0}
                    onClick={handleResend}
                    className="w-full py-3 rounded-2xl border border-white/10 hover:bg-white/5 disabled:opacity-40 text-white/80 hover:text-white font-heading font-bold text-xs transition-all cursor-pointer disabled:cursor-not-allowed"
                  >
                    {resending ? (
                      "Sending new link..."
                    ) : countdown > 0 ? (
                      `Resend link in ${countdown}s`
                    ) : (
                      "Didn't receive email? Resend link ↻"
                    )}
                  </button>
                </div>

                <div className="text-[11px] text-white/40 pt-2 font-mono">
                  Tip: Check your Promotions or Spam folder if you don&apos;t see it within 60 seconds.
                </div>
              </div>
            )}

          </div>

          <div className="text-center mt-6">
            <Link
              href="/login"
              className="text-xs font-mono text-white/40 hover:text-white transition-colors"
            >
              ← Back to Sign In
            </Link>
          </div>

        </div>
      </main>
    </div>
  );
}
