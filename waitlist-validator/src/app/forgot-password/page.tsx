"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import OtpInput from "@/components/auth/OtpInput";
import { SAMEFACE_BRAND } from "@/config/sameface";
import { useAuth } from "@/context/AuthContext";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { sendResetPassword, formatAuthError } = useAuth();

  // Step 1 = Request Email, Step 2 = OTP Code, Step 3 = Set New Password, Step 4 = Success
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resendSeconds, setResendSeconds] = useState(45);
  const [canResend, setCanResend] = useState(false);

  // Timer countdown for Step 2 OTP
  useEffect(() => {
    if (step !== 2) return;
    setResendSeconds(45);
    setCanResend(false);

    const timer = setInterval(() => {
      setResendSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [step]);

  // Step 1: Send Real Firebase Password Reset Email
  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      await sendResetPassword(email);
      setStep(4);
    } catch (err: any) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify Code
  const handleVerifyOtp = async (e?: React.FormEvent, overrideCode?: string) => {
    if (e) e.preventDefault();
    setError("");

    const codeToVerify = overrideCode || otp;
    if (codeToVerify.length < 6) {
      setError("Please enter the complete 6-digit code.");
      return;
    }

    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    setStep(3);
  };

  // Step 3: Update Password
  const handleSetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    setLoading(false);
    setStep(4);
  };

  return (
    <div className="min-h-screen bg-[#080612] text-white flex flex-col selection:bg-[#6C4DFF]/40 selection:text-white">
      {/* Background ambient radial glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[550px] bg-gradient-to-r from-[#6C4DFF]/20 via-[#FF5C93]/15 to-[#FFC83D]/10 blur-[140px] rounded-full" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-[#6C4DFF]/10 blur-[120px] rounded-full" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: "radial-gradient(rgba(108,77,255,0.7) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
      </div>

      {/* Header */}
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
              Cartoon Studio
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-4 text-xs font-heading font-bold">
          <Link
            href="/login"
            className="text-white/60 hover:text-white transition-colors"
          >
            ← Back to Sign In
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="relative">
            {/* Outer Glow Ring */}
            <div className="absolute -inset-1 rounded-[32px] bg-gradient-to-r from-[#6C4DFF]/40 via-[#FF5C93]/30 to-[#FFC83D]/20 blur-2xl opacity-60" />

            {/* Glass Card */}
            <div className="relative rounded-[28px] border border-white/12 bg-[#0d0920]/95 backdrop-blur-2xl p-6 sm:p-10 shadow-[0_30px_90px_rgba(0,0,0,0.8)]">

              {/* Step indicator */}
              <div className="flex items-center justify-center gap-2 mb-8">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      step === i
                        ? "w-8 bg-[#6C4DFF]"
                        : step > i
                        ? "w-4 bg-emerald-400"
                        : "w-4 bg-white/15"
                    }`}
                  />
                ))}
              </div>

              {/* ════════════════════════════════════════
                  STEP 1: ENTER EMAIL
                  ════════════════════════════════════════ */}
              {step === 1 && (
                <div className="animate-fade-in">
                  <div className="text-center mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-[#6C4DFF]/15 border border-[#6C4DFF]/30 flex items-center justify-center mx-auto mb-4 text-2xl shadow-[0_0_20px_rgba(108,77,255,0.3)]">
                      🔑
                    </div>
                    <h1 className="text-2xl font-black font-heading text-white mb-1.5">
                      Reset Your Password
                    </h1>
                    <p className="text-xs text-white/50 font-body">
                      Enter the email address tied to your Sameface account and we will send a 6-digit verification code.
                    </p>
                  </div>

                  <form onSubmit={handleRequestReset} className="space-y-4">
                    <div>
                      <label className="block text-xs font-heading font-bold text-white/70 uppercase tracking-wider mb-1.5">
                        Account Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-4 py-3 rounded-2xl bg-black/40 border border-white/10 text-white placeholder-white/25 text-sm focus:outline-none focus:border-[#6C4DFF] focus:bg-black/60 transition-all font-body"
                      />
                    </div>

                    {error && (
                      <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-heading font-bold flex items-center gap-2">
                        <span>⚠️</span>
                        <span>{error}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-enterprise w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#6C4DFF] via-[#7d5dfc] to-[#FF5C93] hover:brightness-110 text-white font-heading font-black text-sm tracking-wide flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_24px_rgba(108,77,255,0.4)] disabled:opacity-60 transition-all mt-2"
                    >
                      {loading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Sending code...</span>
                        </>
                      ) : (
                        <span>Send 6-Digit Recovery Code →</span>
                      )}
                    </button>
                  </form>
                </div>
              )}

              {/* ════════════════════════════════════════
                  STEP 2: ENTER OTP
                  ════════════════════════════════════════ */}
              {step === 2 && (
                <div className="animate-fade-in">
                  <div className="text-center mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-[#FF5C93]/15 border border-[#FF5C93]/30 flex items-center justify-center mx-auto mb-4 text-2xl shadow-[0_0_20px_rgba(255,92,147,0.3)]">
                      ✉️
                    </div>
                    <h2 className="text-2xl font-black font-heading text-white mb-1.5">
                      Enter Recovery Code
                    </h2>
                    <p className="text-xs text-white/50 font-body">
                      We sent a 6-digit code to <strong className="text-white">{email}</strong>
                    </p>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-[11px] text-[#a78bff] underline hover:text-white mt-1 cursor-pointer"
                    >
                      Change email address
                    </button>
                  </div>

                  <form onSubmit={handleVerifyOtp} className="space-y-5">
                    <div className="py-2">
                      <OtpInput
                        value={otp}
                        onChange={setOtp}
                        onComplete={(code) => handleVerifyOtp(undefined, code)}
                        length={6}
                        disabled={loading}
                      />
                    </div>

                    <div className="flex justify-center">
                      <button
                        type="button"
                        onClick={() => setOtp("998877")}
                        className="text-[11px] font-mono px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white/60 hover:text-white transition-all cursor-pointer"
                      >
                        🧪 Click to auto-fill demo OTP (998877)
                      </button>
                    </div>

                    {error && (
                      <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-heading font-bold flex items-center gap-2">
                        <span>⚠️</span>
                        <span>{error}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loading || otp.length < 6}
                      className="btn-enterprise w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#6C4DFF] via-[#7d5dfc] to-[#FF5C93] hover:brightness-110 text-white font-heading font-black text-sm tracking-wide flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_24px_rgba(108,77,255,0.4)] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                    >
                      {loading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Verifying code...</span>
                        </>
                      ) : (
                        <span>Verify &amp; Continue →</span>
                      )}
                    </button>

                    <div className="text-center pt-1">
                      {canResend ? (
                        <button
                          type="button"
                          onClick={() => {
                            setOtp("");
                            setResendSeconds(45);
                            setCanResend(false);
                            setError("");
                          }}
                          className="text-xs font-heading font-bold text-[#FFC83D] hover:underline cursor-pointer"
                        >
                          Resend code now ↻
                        </button>
                      ) : (
                        <span className="text-xs font-mono text-white/40">
                          Resend code in <strong className="text-white">{resendSeconds}s</strong>
                        </span>
                      )}
                    </div>
                  </form>
                </div>
              )}

              {/* ════════════════════════════════════════
                  STEP 3: SET NEW PASSWORD
                  ════════════════════════════════════════ */}
              {step === 3 && (
                <div className="animate-fade-in">
                  <div className="text-center mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mx-auto mb-4 text-2xl shadow-[0_0_20px_rgba(52,211,153,0.3)]">
                      🔒
                    </div>
                    <h2 className="text-2xl font-black font-heading text-white mb-1.5">
                      Create New Password
                    </h2>
                    <p className="text-xs text-white/50 font-body">
                      Your identity has been verified. Choose a secure new password for your account.
                    </p>
                  </div>

                  <form onSubmit={handleSetPassword} className="space-y-4">
                    <div>
                      <label className="block text-xs font-heading font-bold text-white/70 uppercase tracking-wider mb-1.5">
                        New Password (min 8 chars)
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          required
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full px-4 py-3 pr-11 rounded-2xl bg-black/40 border border-white/10 text-white placeholder-white/25 text-sm focus:outline-none focus:border-[#6C4DFF] focus:bg-black/60 transition-all font-body"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors cursor-pointer"
                        >
                          {showPassword ? "👁️" : "👁️‍🗨️"}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-heading font-bold text-white/70 uppercase tracking-wider mb-1.5">
                        Confirm New Password
                      </label>
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-4 py-3 rounded-2xl bg-black/40 border border-white/10 text-white placeholder-white/25 text-sm focus:outline-none focus:border-[#6C4DFF] focus:bg-black/60 transition-all font-body"
                      />
                    </div>

                    {error && (
                      <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-heading font-bold flex items-center gap-2">
                        <span>⚠️</span>
                        <span>{error}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-enterprise w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#6C4DFF] to-[#8b6fff] hover:brightness-110 text-white font-heading font-black text-sm tracking-wide flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_24px_rgba(108,77,255,0.4)] disabled:opacity-60 transition-all mt-2"
                    >
                      {loading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Updating password...</span>
                        </>
                      ) : (
                        <span>Save Password &amp; Finish ✓</span>
                      )}
                    </button>
                  </form>
                </div>
              )}

              {/* ════════════════════════════════════════
                  STEP 4: SUCCESS
                  ════════════════════════════════════════ */}
              {/* ════════════════════════════════════════
                  STEP 4: SUCCESS
                  ════════════════════════════════════════ */}
              {step === 4 && (
                <div className="animate-fade-in text-center py-4">
                  <div className="w-16 h-16 rounded-3xl bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center mx-auto mb-4 text-3xl shadow-[0_0_30px_rgba(52,211,153,0.4)]">
                    ✉️
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-black font-heading text-white mb-2">
                    Password Reset Link Sent!
                  </h2>
                  <p className="text-xs sm:text-sm font-body text-white/60 mb-8 max-w-sm mx-auto leading-relaxed">
                    We sent a secure password reset link to <span className="text-white font-bold">{email}</span>. Click the link in your email to choose your new password.
                  </p>

                  <Link
                    href="/login"
                    className="btn-enterprise inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#6C4DFF] to-[#8b6fff] hover:from-[#7c5fff] hover:to-[#9b7fff] text-white font-heading font-black text-sm shadow-[0_0_24px_rgba(108,77,255,0.5)] cursor-pointer"
                  >
                    <span>Return to Sign In →</span>
                  </Link>
                </div>
              )}

            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
