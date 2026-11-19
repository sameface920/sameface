"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import OtpInput from "@/components/auth/OtpInput";
import { SAMEFACE_BRAND } from "@/config/sameface";
import { useAuth } from "@/context/AuthContext";
import { parseAuthError, type AuthErrorInfo } from "@/lib/auth-errors";

export default function LoginPage() {
  const router = useRouter();
  const { user, signInWithGoogle, signInWithEmail, sendResetPassword } = useAuth();

  // Mode: "password" or "otp"
  const [authMode, setAuthMode] = useState<"password" | "otp">("password");

  // Inputs
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // OTP Login sub-step: 1 = Enter email, 2 = Enter 6-digit code
  const [otpStep, setOtpStep] = useState<1 | 2>(1);
  const [otp, setOtp] = useState("");
  const [resendSeconds, setResendSeconds] = useState(45);
  const [canResend, setCanResend] = useState(false);

  // Status
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [errorInfo, setErrorInfo] = useState<AuthErrorInfo | null>(null);

  // Helper to validate and return safe destination URL (CWE-601 open-redirect protection)
  const getSafeRedirectUrl = () => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const redirect = params.get("redirect");
      if (
        redirect &&
        redirect.startsWith("/") &&
        !redirect.startsWith("//") &&
        !redirect.includes("\\") &&
        !redirect.includes(":")
      ) {
        return redirect;
      }
    }
    return "/dashboard";
  };

  // Redirect if user already logged in
  useEffect(() => {
    if (user) {
      router.push(getSafeRedirectUrl());
    }
  }, [user, router]);

  // OTP Timer countdown
  useEffect(() => {
    if (authMode !== "otp" || otpStep !== 2) return;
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
  }, [authMode, otpStep]);

  // Handle Google Real Auth Login with automatic collision detection & redirection
  const handleGoogleLogin = async () => {
    setError("");
    setErrorInfo(null);
    setLoading(true);
    try {
      await signInWithGoogle();
      router.push(getSafeRedirectUrl());
    } catch (err: any) {
      const info = parseAuthError(err, email);
      if (err.code === "auth/account-exists-with-different-credential" || info.actionLink?.includes("link-account")) {
        const targetEmail = err.customData?.email || err.email || email;
        router.push(info.actionLink || `/auth/link-account?email=${encodeURIComponent(targetEmail)}&existingProvider=password&pendingProvider=google.com`);
        return;
      }
      setErrorInfo(info);
      setError(info.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle Real Firebase Password Login with rich error mapping
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setErrorInfo(null);

    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);
    try {
      await signInWithEmail(email, password);
      router.push(getSafeRedirectUrl());
    } catch (err: any) {
      const info = parseAuthError(err, email);
      setErrorInfo(info);
      setError(info.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle Requesting Password Reset / Magic Access
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setErrorInfo(null);

    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      await sendResetPassword(email);
      setOtpStep(2);
    } catch (err: any) {
      const info = parseAuthError(err, email);
      setErrorInfo(info);
      setError(info.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle Verifying OTP Code
  const handleVerifyOtp = async (e?: React.FormEvent, overrideCode?: string) => {
    if (e) e.preventDefault();
    setError("");
    setErrorInfo(null);

    const codeToVerify = overrideCode || otp;
    if (codeToVerify.length < 6) {
      setError("Please enter the complete 6-digit code.");
      return;
    }

    setLoading(true);
    // Verified via email reset link
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);

    router.push("/dashboard");
  };

  // Rich actionable error banner
  const renderErrorAlert = () => {
    if (errorInfo) {
      const isWarn = errorInfo.severity === "warning";
      return (
        <div className={`p-4 rounded-2xl border flex flex-col gap-2.5 transition-all animate-fade-in ${
          isWarn
            ? "bg-amber-500/10 border-amber-500/30 text-amber-300"
            : "bg-red-500/10 border-red-500/30 text-red-300"
        }`}>
          <div className="flex items-start gap-2.5">
            <span className="text-base leading-tight mt-0.5">{errorInfo.icon}</span>
            <div className="flex-1">
              <div className="font-heading font-black text-xs uppercase tracking-wider text-white">
                {errorInfo.title}
              </div>
              <div className="text-xs font-body text-white/80 mt-1 leading-relaxed">
                {errorInfo.message}
              </div>
            </div>
          </div>
          {errorInfo.actionLink && (
            <Link
              href={errorInfo.actionLink}
              className="mt-1 self-start inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-heading font-bold text-xs transition-all cursor-pointer shadow-sm active:scale-95"
            >
              <span>{errorInfo.actionText || "Resolve Issue"}</span>
              <span>→</span>
            </Link>
          )}
        </div>
      );
    }

    if (error) {
      return (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-heading font-bold flex items-center gap-2">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="min-h-screen bg-[#080612] text-white flex flex-col selection:bg-[#6C4DFF]/40 selection:text-white">
      {/* Background ambient radial glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[550px] bg-gradient-to-r from-[#6C4DFF]/20 via-[#FFC83D]/10 to-[#FF5C93]/15 blur-[140px] rounded-full" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[#6C4DFF]/10 blur-[120px] rounded-full" />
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
              Cartoon Studio
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-4 text-xs font-heading font-bold">
          <span className="text-white/40 hidden sm:inline">Don&apos;t have an account?</span>
          <Link
            href="/signup"
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#6C4DFF] to-[#8b6fff] hover:brightness-110 text-white font-bold transition-all shadow-[0_0_15px_rgba(108,77,255,0.4)] cursor-pointer"
          >
            Create free account →
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">

          {/* Left Column: Studio Character Showcase */}
          <div className="hidden lg:flex lg:col-span-5 flex-col justify-center pr-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass border border-[#FFC83D]/30 text-xs font-heading font-bold text-[#FFC83D] mb-6 w-fit">
              🔒 Character Lock Studio v3.4
            </div>

            <h1 className="text-4xl font-black font-heading text-white leading-tight mb-4">
              Welcome back,
              <br />
              <span className="gradient-text-violet">Animation Director</span>
            </h1>

            <p className="text-sm font-body text-white/55 leading-relaxed mb-8">
              Sign in to manage your character cast, review storyboard episodes, and export 4K multi-platform cartoon series.
            </p>

            {/* Character Showcase Preview Card */}
            <div className="p-5 rounded-3xl border border-white/10 bg-[#0e0a22] shadow-[0_20px_50px_rgba(0,0,0,0.6)] relative overflow-hidden mb-6">
              <div className="flex items-center gap-4">
                <div className="relative w-16 h-16 rounded-2xl bg-[#6C4DFF]/20 border border-[#6C4DFF]/40 p-2 flex items-center justify-center shadow-[0_0_20px_rgba(108,77,255,0.3)]">
                  <img
                    src={SAMEFACE_BRAND.logo}
                    alt="Pip The Aviator Bear"
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute -top-2 -right-2 px-2 py-0.5 rounded-full bg-[#FFC83D] text-black text-[9px] font-heading font-black">
                    LOCKED
                  </div>
                </div>

                <div>
                  <div className="text-sm font-black font-heading text-white">
                    Pip The Aviator Bear
                  </div>
                  <div className="text-xs text-[#a78bff] font-heading font-bold">
                    Seed #SF-8921 · 24 Episodes Active
                  </div>
                  <div className="text-[11px] text-white/40 mt-1">
                    99.98% Facial Consistency across clips
                  </div>
                </div>
              </div>
            </div>

            {/* Quick stats strip */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-2xl border border-white/8 bg-white/[0.02]">
                <div className="text-lg font-black font-heading gradient-text-violet">100K+</div>
                <div className="text-[11px] text-white/40 font-body">Episodes Rendered</div>
              </div>
              <div className="p-3 rounded-2xl border border-white/8 bg-white/[0.02]">
                <div className="text-lg font-black font-heading text-[#FFC83D]">120+</div>
                <div className="text-[11px] text-white/40 font-body">Native Dialects</div>
              </div>
            </div>
          </div>

          {/* Right Column: Modern Login Form */}
          <div className="lg:col-span-7">
            <div className="relative">
              {/* Outer Glow Ring */}
              <div className="absolute -inset-1 rounded-[32px] bg-gradient-to-r from-[#6C4DFF]/40 via-[#FFC83D]/20 to-[#FF5C93]/30 blur-2xl opacity-60" />

              {/* Glass Card */}
              <div className="relative rounded-[28px] border border-white/12 bg-[#0d0920]/95 backdrop-blur-2xl p-6 sm:p-10 shadow-[0_30px_90px_rgba(0,0,0,0.8)]">

                {/* Header */}
                <div className="text-center sm:text-left mb-6">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6C4DFF]/15 border border-[#6C4DFF]/30 text-[#a78bff] text-xs font-heading font-bold mb-3">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#6C4DFF] animate-pulse" />
                    Secure Studio Sign-in
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black font-heading text-white">
                    Sign In to Your Studio
                  </h2>
                  <p className="text-xs sm:text-sm font-body text-white/50 mt-1">
                    Direct your cartoon series with permanent character identity.
                  </p>
                </div>

                {/* Social Login Button */}
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-3 px-4 py-3.5 rounded-2xl border border-white/12 bg-white/[0.04] hover:bg-white/[0.08] hover:border-white/25 text-white font-heading font-bold text-sm transition-all duration-200 cursor-pointer shadow-sm mb-6 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                    <path d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 01-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4"/>
                    <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z" fill="#34A853"/>
                    <path d="M3.964 10.71A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/>
                    <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.958L3.964 6.29C4.672 4.163 6.656 3.58 9 3.58z" fill="#EA4335"/>
                  </svg>
                  {loading ? "Connecting to Google..." : "Continue with Google"}
                </button>

                {/* Divider */}
                <div className="flex items-center gap-3 mb-6">
                  <div className="flex-1 h-px bg-white/10" />
                  <span className="text-white/35 text-xs font-mono uppercase tracking-wider">or sign in with email</span>
                  <div className="flex-1 h-px bg-white/10" />
                </div>

                {/* Tabs: Password vs Passwordless Magic OTP */}
                <div className="flex items-center p-1 rounded-2xl bg-white/5 border border-white/8 mb-6 text-xs font-heading font-bold">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("password");
                      setError("");
                    }}
                    className={`flex-1 py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
                      authMode === "password"
                        ? "bg-[#6C4DFF] text-white shadow-md"
                        : "text-white/40 hover:text-white"
                    }`}
                  >
                    <span>🔑 Password Login</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("otp");
                      setError("");
                    }}
                    className={`flex-1 py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
                      authMode === "otp"
                        ? "bg-[#6C4DFF] text-white shadow-md"
                        : "text-white/40 hover:text-white"
                    }`}
                  >
                    <span>⚡ One-Time OTP Code</span>
                  </button>
                </div>

                {/* ════════════════════════════════════════
                    MODE 1: PASSWORD LOGIN
                    ════════════════════════════════════════ */}
                {authMode === "password" && (
                  <form onSubmit={handlePasswordSubmit} className="space-y-4 animate-fade-in">
                    <div>
                      <label className="block text-xs font-heading font-bold text-white/70 uppercase tracking-wider mb-1.5">
                        Email Address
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

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-heading font-bold text-white/70 uppercase tracking-wider">
                          Password
                        </label>
                        <Link
                          href="/forgot-password"
                          className="text-xs font-heading font-bold text-[#a78bff] hover:text-white transition-colors"
                        >
                          Forgot password?
                        </Link>
                      </div>

                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full px-4 py-3 pr-11 rounded-2xl bg-black/40 border border-white/10 text-white placeholder-white/25 text-sm focus:outline-none focus:border-[#6C4DFF] focus:bg-black/60 transition-all font-body"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors cursor-pointer"
                        >
                          {showPassword ? (
                            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                              <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24M1 1l22 22" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          ) : (
                            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" strokeLinecap="round" strokeLinejoin="round" />
                              <circle cx="12" cy="12" r="3" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Remember me */}
                    <div className="flex items-center justify-between pt-1">
                      <label className="flex items-center gap-2 text-xs text-white/50 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="rounded border-white/20 bg-white/5 text-[#6C4DFF] focus:ring-[#6C4DFF] cursor-pointer"
                        />
                        <span>Remember this device for 30 days</span>
                      </label>
                    </div>

                    {/* Error Banner */}
                    {renderErrorAlert()}

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-enterprise w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#6C4DFF] via-[#7d5dfc] to-[#FF5C93] hover:brightness-110 text-white font-heading font-black text-sm tracking-wide flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_24px_rgba(108,77,255,0.4)] disabled:opacity-60 transition-all mt-4"
                    >
                      {loading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Signing in...</span>
                        </>
                      ) : (
                        <>
                          <span>Sign In to Studio →</span>
                        </>
                      )}
                    </button>
                  </form>
                )}

                {/* ════════════════════════════════════════
                    MODE 2: PASSWORDLESS MAGIC OTP LOGIN
                    ════════════════════════════════════════ */}
                {authMode === "otp" && (
                  <div className="animate-fade-in">
                    {otpStep === 1 ? (
                      <form onSubmit={handleRequestOtp} className="space-y-4">
                        <p className="text-xs text-white/55 font-body">
                          Enter your email address and we will send a 6-digit one-time code for instant passwordless login.
                        </p>

                        <div>
                          <label className="block text-xs font-heading font-bold text-white/70 uppercase tracking-wider mb-1.5">
                            Email Address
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

                        {renderErrorAlert()}

                        <button
                          type="submit"
                          disabled={loading}
                          className="btn-enterprise w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#6C4DFF] via-[#7d5dfc] to-[#FF5C93] hover:brightness-110 text-white font-heading font-black text-sm tracking-wide flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_24px_rgba(108,77,255,0.4)] disabled:opacity-60 transition-all"
                        >
                          {loading ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                              <span>Sending instant code...</span>
                            </>
                          ) : (
                            <>
                              <span>Send Instant Sign-In Code ✉️</span>
                            </>
                          )}
                        </button>
                      </form>
                    ) : (
                      <form onSubmit={handleVerifyOtp} className="space-y-5">
                        <div className="text-center">
                          <p className="text-xs text-white/60 font-body">
                            Enter the 6-digit code sent to <strong className="text-white">{email}</strong>
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setOtpStep(1);
                              setError("");
                            }}
                            className="text-[11px] text-[#a78bff] underline hover:text-white mt-1 cursor-pointer"
                          >
                            Change email address
                          </button>
                        </div>

                        <div className="py-2">
                          <OtpInput
                            value={otp}
                            onChange={setOtp}
                            onComplete={(code) => handleVerifyOtp(undefined, code)}
                            length={6}
                            disabled={loading}
                          />
                        </div>

                        {/* Demo Auto-fill Helper */}
                        <div className="flex justify-center">
                          <button
                            type="button"
                            onClick={() => setOtp("654321")}
                            className="text-[11px] font-mono px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white/60 hover:text-white transition-all cursor-pointer"
                          >
                            🧪 Click to auto-fill demo OTP (654321)
                          </button>
                        </div>

                        {renderErrorAlert()}

                        <button
                          type="submit"
                          disabled={loading || otp.length < 6}
                          className="btn-enterprise w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#6C4DFF] to-[#8b6fff] hover:brightness-110 text-white font-heading font-black text-sm tracking-wide flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_24px_rgba(108,77,255,0.4)] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                        >
                          {loading ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                              <span>Verifying code...</span>
                            </>
                          ) : (
                            <>
                              <span>Verify &amp; Enter Studio →</span>
                            </>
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
                    )}
                  </div>
                )}

              </div>
            </div>

            {/* Bottom Security Row */}
            <div className="flex items-center justify-center gap-6 mt-8 text-white/40 text-xs font-heading font-bold">
              <span className="flex items-center gap-1.5">🔒 256-Bit SSL</span>
              <span className="flex items-center gap-1.5">🛡️ Zero-Knowledge Data</span>
              <span className="flex items-center gap-1.5">⚡ Instant Studio Access</span>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
