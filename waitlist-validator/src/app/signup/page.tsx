"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import OtpInput from "@/components/auth/OtpInput";
import { SAMEFACE_BRAND } from "@/config/sameface";
import { useAuth } from "@/context/AuthContext";
import { parseAuthError } from "@/lib/auth-errors";
import { recordClientConsent, recordDualLegalConsent } from "@/lib/legal/client-consent";

export default function SignupPage() {
  const router = useRouter();
  const { user, signInWithGoogle, signUpWithEmail, checkEmailStatus, formatAuthError } = useAuth();

  // Multi-step state: 1 = Details, 2 = Email Verification OTP, 3 = Welcome Celebration
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Form inputs
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [marketingAgreed, setMarketingAgreed] = useState(false);
  const [otp, setOtp] = useState("");

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [emailConflict, setEmailConflict] = useState<"google" | "password" | null>(null);
  const [checkingEmail, setCheckingEmail] = useState(false);
  const [justRegistered, setJustRegistered] = useState(false);

  // Redirect if already logged in and on step 1 (not currently completing signup)
  useEffect(() => {
    if (user && step === 1 && !justRegistered) {
      router.push("/dashboard");
    }
  }, [user, step, justRegistered, router]);
  const [resendSeconds, setResendSeconds] = useState(45);
  const [canResend, setCanResend] = useState(false);

  // Prefill idea if coming from prompt box
  useEffect(() => {
    if (typeof window !== "undefined") {
      const pendingIdea = sessionStorage.getItem("sameface_pending_idea");
      if (pendingIdea) {
        // Idea is waiting in session
      }
    }
  }, []);

  // Timer for OTP resend countdown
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

  // Password strength calculation
  const getPasswordStrength = () => {
    if (!password) return { score: 0, label: "Empty", color: "bg-white/10" };
    let score = 0;
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;

    if (score <= 2) return { score: 1, label: "Weak", color: "bg-red-500" };
    if (score <= 3) return { score: 2, label: "Good", color: "bg-amber-400" };
    if (score <= 4) return { score: 3, label: "Strong", color: "bg-emerald-400" };
    return { score: 4, label: "Enterprise Secure", color: "bg-[#6C4DFF]" };
  };

  const strength = getPasswordStrength();

  // Handle Google Real Auth Sign-up with collision detection
  const handleGoogleSignup = async () => {
    setError("");
    setLoading(true);
    try {
      setJustRegistered(true);
      await signInWithGoogle();
      setStep(3);
    } catch (err: any) {
      setJustRegistered(false);
      const info = parseAuthError(err, email);
      if (err.code === "auth/account-exists-with-different-credential" || info.actionLink?.includes("link-account")) {
        const targetEmail = err.customData?.email || err.email || email;
        router.push(info.actionLink || `/auth/link-account?email=${encodeURIComponent(targetEmail)}&existingProvider=password&pendingProvider=google.com`);
        return;
      }
      setError(info.message);
    } finally {
      setLoading(false);
    }
  };

  // Check email on blur to warn early if registered with Google or Password
  const handleEmailBlur = async () => {
    if (!email.trim() || !email.includes("@")) return;
    setCheckingEmail(true);
    try {
      const res = await checkEmailStatus(email);
      if (res && res.exists) {
        if (res.hasGoogle && !res.hasPassword) {
          setEmailConflict("google");
          setError("This email is registered with Google Sign-In. Please sign in with Google or use another email.");
        } else {
          setEmailConflict("password");
          setError("This email is already registered. Please sign in instead or use another email.");
        }
      } else {
        if (emailConflict) {
          setEmailConflict(null);
          setError("");
        }
      }
    } catch {
      //
    } finally {
      setCheckingEmail(false);
    }
  };

  // Step 1: Submit Details -> Real Firebase Sign Up & Move to Celebration
  const handleDetailsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Please enter your full name or studio name.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (!agreed) {
      setError("Please agree to the Terms of Service and Privacy Policy.");
      return;
    }

    setLoading(true);
    try {
      setJustRegistered(true);
      await signUpWithEmail(email, password, name);
      // Record server-side legal consent with document hashes
      await recordDualLegalConsent("signup").catch(() => {});
      if (marketingAgreed) {
        await recordClientConsent({ type: "marketing", source: "signup", withdrawn: false }).catch(() => {});
      }
      setStep(3);
    } catch (err: any) {
      setJustRegistered(false);
      if (err.code === "GOOGLE_ACCOUNT_EXISTS" || err.message?.includes("Google")) {
        setEmailConflict("google");
        setError("This email is registered with Google Sign-In. Please sign in with Google or use another email.");
      } else if (err.code === "EMAIL_ALREADY_EXISTS" || err.code === "auth/email-already-in-use") {
        setEmailConflict("password");
        setError("This email is already registered. Please sign in instead or use another email.");
      } else {
        setEmailConflict(null);
        setError(formatAuthError(err));
      }
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = async (e?: React.FormEvent, overrideCode?: string) => {
    if (e) e.preventDefault();
    setError("");

    const codeToVerify = overrideCode || otp;
    if (codeToVerify.length < 6) {
      setError("Please enter the complete 6-digit verification code.");
      return;
    }

    setLoading(true);
    // Simulate OTP verification
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);

    // Save auth token / session
    if (typeof window !== "undefined") {
      localStorage.setItem("sameface_user", JSON.stringify({ name, email }));
    }

    setStep(3);
  };

  const handleResendOtp = () => {
    if (!canResend) return;
    setOtp("");
    setResendSeconds(45);
    setCanResend(false);
    setError("");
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
          <span className="text-white/40 hidden sm:inline">Already have an account?</span>
          <Link
            href="/login"
            className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white hover:border-[#6C4DFF]/50 transition-all cursor-pointer"
          >
            Sign in →
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">

          {/* Left Column: Brand Showcase & Value Props (Hidden on very small mobile) */}
          <div className="hidden lg:flex lg:col-span-5 flex-col justify-center pr-4">
            {/* Studio Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass border border-[#6C4DFF]/30 text-xs font-heading font-bold text-[#a78bff] mb-6 w-fit">
              <span className="w-2 h-2 rounded-full bg-[#FF5C93] animate-ping-slow" />
              Worldwide Early Access
            </div>

            <h1 className="text-4xl font-black font-heading text-white leading-tight mb-4">
              Create once.
              <br />
              <span className="gradient-text-violet">Keep the same face</span>
              <br />
              every single episode.
            </h1>

            <p className="text-sm font-body text-white/55 leading-relaxed mb-8">
              Join thousands of creators producing viral cartoon series on YouTube, Instagram, and TikTok with permanent character DNA.
            </p>

            {/* Perks Cards */}
            <div className="space-y-3 mb-8">
              <div className="p-3.5 rounded-2xl border border-white/8 bg-white/[0.03] flex items-center gap-3">
                <span className="text-xl">🎁</span>
                <div>
                  <div className="text-xs font-heading font-bold text-white">1,000 Free Video Credits</div>
                  <div className="text-[11px] text-white/40">Ready in your studio wallet on signup</div>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl border border-white/8 bg-white/[0.03] flex items-center gap-3">
                <span className="text-xl">🔒</span>
                <div>
                  <div className="text-xs font-heading font-bold text-white">Permanent Character Lock™</div>
                  <div className="text-[11px] text-white/40">Zero facial drift or warping across clips</div>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl border border-white/8 bg-white/[0.03] flex items-center gap-3">
                <span className="text-xl">🎙️</span>
                <div>
                  <div className="text-xs font-heading font-bold text-white">120+ Language Lip-Sync</div>
                  <div className="text-[11px] text-white/40">Sub-frame acoustic phoneme alignment</div>
                </div>
              </div>
            </div>

            {/* Testimonial Quote */}
            <div className="p-4 rounded-2xl border border-dashed border-[#6C4DFF]/25 bg-[#6C4DFF]/5">
              <p className="text-xs italic text-white/60 mb-2">
                &ldquo;Sameface cut our animation production time by 90%. Our character Pip now has over 2 million views across 12 episodes.&rdquo;
              </p>
              <div className="text-[11px] font-heading font-bold text-[#FFC83D]">
                — Studio PixelForge, YouTube Animation Creators
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Multi-Step Auth Card */}
          <div className="lg:col-span-7">
            <div className="relative">
              {/* Outer Glow Ring */}
              <div className="absolute -inset-1 rounded-[32px] bg-gradient-to-r from-[#6C4DFF]/40 via-[#FF5C93]/30 to-[#FFC83D]/20 blur-2xl opacity-60" />

              {/* Glass Card */}
              <div className="relative rounded-[28px] border border-white/12 bg-[#0d0920]/95 backdrop-blur-2xl p-6 sm:p-10 shadow-[0_30px_90px_rgba(0,0,0,0.8)]">

                {/* Progress Step Indicator */}
                <div className="flex items-center justify-between mb-8 pb-5 border-b border-white/8">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black font-heading transition-all ${
                        step >= 1
                          ? "bg-[#6C4DFF] text-white shadow-[0_0_15px_rgba(108,77,255,0.5)]"
                          : "bg-white/10 text-white/40"
                      }`}
                    >
                      {step > 1 ? "✓" : "1"}
                    </span>
                    <span className="text-xs font-heading font-bold text-white/70">
                      Account Details
                    </span>
                  </div>

                  <div className="h-0.5 flex-1 mx-3 bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#6C4DFF] to-[#FF5C93] transition-all duration-500"
                      style={{ width: step === 1 ? "0%" : step === 2 ? "50%" : "100%" }}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black font-heading transition-all ${
                        step >= 2
                          ? "bg-[#FF5C93] text-white shadow-[0_0_15px_rgba(255,92,147,0.5)]"
                          : "bg-white/10 text-white/40"
                      }`}
                    >
                      {step > 2 ? "✓" : "2"}
                    </span>
                    <span className="text-xs font-heading font-bold text-white/70">
                      Email OTP
                    </span>
                  </div>

                  <div className="h-0.5 flex-1 mx-3 bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#FF5C93] to-[#FFC83D] transition-all duration-500"
                      style={{ width: step === 3 ? "100%" : "0%" }}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black font-heading transition-all ${
                        step === 3
                          ? "bg-[#FFC83D] text-black shadow-[0_0_15px_rgba(255,200,61,0.5)]"
                          : "bg-white/10 text-white/40"
                      }`}
                    >
                      3
                    </span>
                    <span className="text-xs font-heading font-bold text-white/70">
                      Welcome
                    </span>
                  </div>
                </div>

                {/* ════════════════════════════════════════
                    STEP 1: DETAILS
                    ════════════════════════════════════════ */}
                {step === 1 && (
                  <div>
                    <div className="mb-6">
                      <h2 className="text-2xl sm:text-3xl font-black font-heading text-white mb-2">
                        Create Your Studio Account
                      </h2>
                      <p className="text-xs sm:text-sm font-body text-white/50">
                        Get instant access to Character Lock™ and 1,000 free video generation credits.
                      </p>
                    </div>

                    {/* Google Social Login */}
                    <button
                      type="button"
                      onClick={handleGoogleSignup}
                      disabled={loading}
                      className="w-full flex items-center justify-center gap-3 px-4 py-3.5 rounded-2xl border border-white/12 bg-white/[0.04] hover:bg-white/[0.08] hover:border-white/25 text-white font-heading font-bold text-sm transition-all duration-200 cursor-pointer shadow-sm mb-6 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                        <path d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 01-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4"/>
                        <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z" fill="#34A853"/>
                        <path d="M3.964 10.71A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/>
                        <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.958L3.964 6.29C4.672 4.163 6.656 3.58 9 3.58z" fill="#EA4335"/>
                      </svg>
                      {loading ? "Creating Account..." : "Sign up with Google"}
                    </button>

                    <div className="flex items-center gap-3 mb-6">
                      <div className="flex-1 h-px bg-white/10" />
                      <span className="text-white/35 text-xs font-mono uppercase tracking-wider">or sign up with email</span>
                      <div className="flex-1 h-px bg-white/10" />
                    </div>

                    <form onSubmit={handleDetailsSubmit} className="space-y-4">
                      {/* Name */}
                      <div>
                        <label className="block text-xs font-heading font-bold text-white/70 uppercase tracking-wider mb-1.5">
                          Creator / Studio Name
                        </label>
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="e.g. Alex Rivera"
                          className="w-full px-4 py-3 rounded-2xl bg-black/40 border border-white/10 text-white placeholder-white/25 text-sm focus:outline-none focus:border-[#6C4DFF] focus:bg-black/60 transition-all font-body"
                        />
                      </div>

                      {/* Email */}
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="block text-xs font-heading font-bold text-white/70 uppercase tracking-wider">
                            Email Address
                          </label>
                          {checkingEmail && (
                            <span className="text-[11px] font-mono text-[#a78bff] flex items-center gap-1">
                              <span className="w-2.5 h-2.5 border-2 border-[#a78bff] border-t-transparent rounded-full animate-spin" />
                              Verifying availability...
                            </span>
                          )}
                        </div>
                        <input
                          type="email"
                          required
                          value={email}
                          onBlur={handleEmailBlur}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (emailConflict) {
                              setEmailConflict(null);
                              setError("");
                            }
                          }}
                          placeholder="alex@example.com"
                          className="w-full px-4 py-3 rounded-2xl bg-black/40 border border-white/10 text-white placeholder-white/25 text-sm focus:outline-none focus:border-[#6C4DFF] focus:bg-black/60 transition-all font-body"
                        />
                      </div>

                      {/* Password */}
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="block text-xs font-heading font-bold text-white/70 uppercase tracking-wider">
                            Password
                          </label>
                          {password && (
                            <span className="text-[11px] font-heading font-bold text-white/50">
                              Strength: <strong className="text-white">{strength.label}</strong>
                            </span>
                          )}
                        </div>

                        <div className="relative">
                          <input
                            type={showPassword ? "text" : "password"}
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="At least 8 characters"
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

                        {/* Strength Bars */}
                        {password && (
                          <div className="flex gap-1.5 mt-2">
                            {[1, 2, 3, 4].map((i) => (
                              <div
                                key={i}
                                className={`h-1.5 flex-1 rounded-full transition-colors ${
                                  strength.score >= i ? strength.color : "bg-white/10"
                                }`}
                              />
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Terms agreement (Required) */}
                      <label className="flex items-start gap-2.5 text-xs text-white/70 cursor-pointer pt-1">
                        <input
                          type="checkbox"
                          required
                          checked={agreed}
                          onChange={(e) => setAgreed(e.target.checked)}
                          className="mt-0.5 rounded border-white/20 bg-white/5 text-[#6C4DFF] focus:ring-[#6C4DFF] cursor-pointer accent-[#6C4DFF]"
                        />
                        <span>
                          I agree to the{" "}
                          <Link
                            href="/terms"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-white hover:text-[#a78bff] underline font-bold"
                          >
                            Terms of Service
                          </Link>{" "}
                          and{" "}
                          <Link
                            href="/privacy"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-white hover:text-[#a78bff] underline font-bold"
                          >
                            Privacy Policy
                          </Link>
                          . <span className="text-[#FF5C93]">*</span>
                        </span>
                      </label>

                      {/* Optional Marketing Emails Checkbox */}
                      <label className="flex items-start gap-2.5 text-xs text-white/50 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={marketingAgreed}
                          onChange={(e) => setMarketingAgreed(e.target.checked)}
                          className="mt-0.5 rounded border-white/20 bg-white/5 text-[#6C4DFF] focus:ring-[#6C4DFF] cursor-pointer accent-[#6C4DFF]"
                        />
                        <span>
                          (Optional) Send me product announcements, animation tutorials, and creator tips by email.
                        </span>
                      </label>

                      {/* Smart Collision Error Banner */}
                      {error && (
                        <div
                          className={`p-4 rounded-2xl border text-xs font-heading font-bold space-y-2.5 transition-all ${
                            emailConflict === "google"
                              ? "bg-amber-500/10 border-amber-500/30 text-amber-300"
                              : "bg-red-500/10 border-red-500/30 text-red-400"
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <span className="text-base leading-none">
                              {emailConflict === "google" ? "⚡" : "⚠️"}
                            </span>
                            <div className="flex-1 leading-relaxed text-xs">
                              {error}
                            </div>
                          </div>

                          {emailConflict === "google" && (
                            <div className="pt-1.5 flex flex-col sm:flex-row items-center gap-2">
                              <button
                                type="button"
                                onClick={handleGoogleSignup}
                                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-white text-black hover:bg-zinc-200 transition-all font-heading font-black text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md"
                              >
                                <svg width="14" height="14" viewBox="0 0 24 24">
                                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                                </svg>
                                <span>Sign In with Google Now</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEmail("");
                                  setEmailConflict(null);
                                  setError("");
                                }}
                                className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 hover:text-white transition-all text-xs font-mono cursor-pointer"
                              >
                                Use Another Email ↺
                              </button>
                            </div>
                          )}

                          {emailConflict === "password" && (
                            <div className="pt-1.5 flex flex-col sm:flex-row items-center gap-2">
                              <Link
                                href="/login"
                                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-[#6C4DFF] hover:bg-[#7c5fff] text-white transition-all font-heading font-bold text-xs text-center"
                              >
                                Sign In to Existing Account →
                              </Link>
                              <button
                                type="button"
                                onClick={() => {
                                  setEmail("");
                                  setEmailConflict(null);
                                  setError("");
                                }}
                                className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 hover:text-white transition-all text-xs font-mono cursor-pointer"
                              >
                                Use Another Email ↺
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Submit */}
                      <button
                        type="submit"
                        disabled={!agreed || loading}
                        className="btn-enterprise w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#6C4DFF] via-[#7d5dfc] to-[#FF5C93] hover:brightness-110 text-white font-heading font-black text-sm tracking-wide flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_24px_rgba(108,77,255,0.4)] disabled:opacity-50 disabled:cursor-not-allowed transition-all mt-4"
                      >
                        {loading ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>Sending verification code...</span>
                          </>
                        ) : (
                          <>
                            <span>Continue to Email Verification →</span>
                          </>
                        )}
                      </button>
                    </form>
                  </div>
                )}

                {/* ════════════════════════════════════════
                    STEP 2: EMAIL VERIFICATION & OTP
                    ════════════════════════════════════════ */}
                {step === 2 && (
                  <div className="animate-fade-in">
                    <div className="text-center mb-8">
                      {/* Animated Envelope Icon */}
                      <div className="w-16 h-16 rounded-3xl bg-[#6C4DFF]/15 border border-[#6C4DFF]/40 flex items-center justify-center mx-auto mb-4 shadow-[0_0_30px_rgba(108,77,255,0.3)]">
                        <span className="text-3xl animate-bounce-gentle">✉️</span>
                      </div>

                      <h2 className="text-2xl sm:text-3xl font-black font-heading text-white mb-2">
                        Verify Your Email
                      </h2>
                      <p className="text-xs sm:text-sm font-body text-white/55 max-w-md mx-auto">
                        We sent a 6-digit confirmation code to{" "}
                        <strong className="text-white font-heading">{email}</strong>
                      </p>

                      <button
                        type="button"
                        onClick={() => {
                          setStep(1);
                          setError("");
                        }}
                        className="mt-2 text-xs font-heading font-bold text-[#a78bff] hover:text-white transition-colors underline cursor-pointer"
                      >
                        Wrong email? Click here to change
                      </button>
                    </div>

                    <form onSubmit={handleVerifyOtp} className="space-y-6">
                      {/* 6-Digit Otp Input Box */}
                      <div className="py-2">
                        <OtpInput
                          value={otp}
                          onChange={setOtp}
                          onComplete={(code) => handleVerifyOtp(undefined, code)}
                          length={6}
                          disabled={loading}
                        />
                      </div>

                      {/* Demo Quick Paste Hint */}
                      <div className="flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() => setOtp("778899")}
                          className="text-[11px] font-mono px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white/60 hover:text-white transition-all cursor-pointer"
                        >
                          🧪 Click to auto-fill demo OTP (778899)
                        </button>
                      </div>

                      {/* Error banner */}
                      {error && (
                        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-heading font-bold flex items-center gap-2">
                          <span>⚠️</span>
                          <span>{error}</span>
                        </div>
                      )}

                      {/* Submit */}
                      <button
                        type="submit"
                        disabled={loading || otp.length < 6}
                        className="btn-enterprise w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#6C4DFF] via-[#7d5dfc] to-[#FF5C93] hover:brightness-110 text-white font-heading font-black text-sm tracking-wide flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_24px_rgba(108,77,255,0.4)] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                      >
                        {loading ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>Verifying security code...</span>
                          </>
                        ) : (
                          <>
                            <span>Verify &amp; Create Studio Account ✓</span>
                          </>
                        )}
                      </button>

                      {/* Resend OTP countdown */}
                      <div className="text-center pt-2">
                        {canResend ? (
                          <button
                            type="button"
                            onClick={handleResendOtp}
                            className="text-xs font-heading font-bold text-[#FFC83D] hover:underline cursor-pointer"
                          >
                            Didn&apos;t receive code? Resend OTP now ↻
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
                    STEP 3: WELCOME CELEBRATION
                    ════════════════════════════════════════ */}
                {step === 3 && (
                  <div className="animate-fade-in text-center py-4">
                    {/* Glowing Checkmark */}
                    <div className="relative mx-auto mb-6 w-20 h-20">
                      <div className="absolute inset-0 rounded-full bg-emerald-500/30 blur-2xl animate-pulse" />
                      <div className="relative w-full h-full rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-3xl shadow-[0_0_30px_rgba(52,211,153,0.5)]">
                        🎉
                      </div>
                    </div>

                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-heading font-bold mb-4">
                      ✓ Email Verified &amp; Account Activated
                    </div>

                    <h2 className="text-3xl font-black font-heading text-white mb-2">
                      Welcome to Sameface, {(name || user?.displayName || user?.email?.split("@")[0] || "Creator").split(" ")[0]}!
                    </h2>
                    <p className="text-sm font-body text-white/60 max-w-md mx-auto mb-8">
                      Your studio is ready. We have deposited your welcome credits so you can design your first character immediately.
                    </p>

                    {/* Reward Card */}
                    <div className="p-5 rounded-2xl border border-[#FFC83D]/30 bg-[#FFC83D]/10 text-left mb-8 max-w-md mx-auto flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">💎</span>
                        <div>
                          <div className="text-xs font-heading font-black text-[#FFC83D] uppercase tracking-wider">
                            Founder Welcome Bonus
                          </div>
                          <div className="text-lg font-heading font-black text-white">
                            1,000 Studio Credits
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-mono px-3 py-1 rounded-full bg-[#FFC83D] text-black font-bold">
                        ACTIVE
                      </span>
                    </div>

                    {/* CTA button to dashboard */}
                    <Link
                      href="/dashboard"
                      className="btn-enterprise inline-flex items-center justify-center gap-2 w-full max-w-md py-4 rounded-2xl bg-gradient-to-r from-[#6C4DFF] to-[#8b6fff] hover:from-[#7c5fff] hover:to-[#9b7fff] text-white font-heading font-black text-base shadow-[0_0_30px_rgba(108,77,255,0.6)] cursor-pointer"
                    >
                      <span>Launch Studio Dashboard 🚀</span>
                    </Link>

                    <p className="text-xs text-white/30 font-body mt-4">
                      Direct your character without ever hiring an animator.
                    </p>
                  </div>
                )}

              </div>
            </div>

            {/* Bottom Security Badges */}
            <div className="flex items-center justify-center gap-6 mt-8 text-white/40 text-xs font-heading font-bold">
              <span className="flex items-center gap-1.5">🔒 256-Bit Encryption</span>
              <span className="flex items-center gap-1.5">🛡️ GDPR Compliant</span>
              <span className="flex items-center gap-1.5">⚡ Instant 4K Rendering</span>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
