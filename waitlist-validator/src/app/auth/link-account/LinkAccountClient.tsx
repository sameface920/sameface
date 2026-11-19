"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { signInWithCustomToken } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { SAMEFACE_BRAND } from "@/config/sameface";
import { useAuth } from "@/context/AuthContext";
import { parseAuthError } from "@/lib/auth-errors";

export default function LinkAccountClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { signInWithEmail, signInWithGoogle, refreshProfile } = useAuth();

  const emailParam = searchParams.get("email") || "";
  const existingProvider = searchParams.get("existingProvider") || "password";
  const pendingProvider = searchParams.get("pendingProvider") || "google.com";
  const redirectTarget = searchParams.get("redirect") || "/dashboard";

  const [email, setEmail] = useState(emailParam);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorInfo, setErrorInfo] = useState<any>(null);
  const [success, setSuccess] = useState(false);

  // Handle password verification & server-side account consolidation
  const handleLinkWithPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorInfo(null);

    if (!password) {
      setErrorInfo(parseAuthError("Please enter your existing account password."));
      return;
    }

    setLoading(true);
    try {
      // 1. Authenticate with original password
      await signInWithEmail(email, password);

      // 2. Call server-side link-account endpoint to consolidate Google & Password
      const res = await fetch("/api/auth/link-account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, providerToLink: pendingProvider }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Failed to link accounts.");
      }

      // If customToken returned, refresh session
      if (data.customToken) {
        await signInWithCustomToken(auth, data.customToken);
      }

      await refreshProfile();
      setSuccess(true);
    } catch (err: any) {
      setErrorInfo(parseAuthError(err, email));
    } finally {
      setLoading(false);
    }
  };

  // Handle Google authentication to link
  const handleLinkWithGoogle = async () => {
    setErrorInfo(null);
    setLoading(true);
    try {
      await signInWithGoogle();
      // Link backend
      await fetch("/api/auth/link-account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, providerToLink: "password" }),
      });
      await refreshProfile();
      setSuccess(true);
    } catch (err: any) {
      setErrorInfo(parseAuthError(err, email));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080612] text-white flex flex-col selection:bg-[#6C4DFF]/40 selection:text-white">
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-gradient-to-b from-[#6C4DFF]/20 via-[#FF5C93]/10 to-transparent blur-[120px] rounded-full" />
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
              Identity Resolver
            </span>
          </div>
        </Link>

        <Link
          href="/login"
          className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-heading font-bold transition-all"
        >
          Sign in →
        </Link>
      </header>

      {/* Main Container */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-16">
        <div className="w-full max-w-lg">

          <div className="glass-dark rounded-3xl border border-white/10 p-7 sm:p-9 shadow-2xl relative overflow-hidden">
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#6C4DFF]/20 blur-3xl rounded-full pointer-events-none" />

            {/* ─── SUCCESS STATE ─── */}
            {success ? (
              <div className="py-6 text-center space-y-5 animate-fade-in">
                <div className="relative mx-auto w-20 h-20">
                  <div className="absolute inset-0 rounded-full bg-emerald-500/30 blur-2xl animate-pulse" />
                  <div className="relative w-full h-full rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-4xl shadow-[0_0_30px_rgba(52,211,153,0.5)]">
                    ✓
                  </div>
                </div>

                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-heading font-bold">
                  ✓ Accounts Successfully Linked
                </div>

                <h2 className="text-2xl sm:text-3xl font-black font-heading text-white">
                  Profile Unified!
                </h2>

                <p className="text-xs sm:text-sm font-body text-white/60 max-w-sm mx-auto leading-relaxed">
                  Your Google account and email credentials are now linked to the same studio profile. You can sign in using either method without losing your 1,000 credits or saved characters.
                </p>

                <div className="pt-4">
                  <button
                    onClick={() => router.push(redirectTarget)}
                    className="btn-enterprise w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#6C4DFF] via-[#7d5dfc] to-[#FF5C93] text-white font-heading font-black text-sm shadow-[0_0_24px_rgba(108,77,255,0.5)] cursor-pointer"
                  >
                    <span>Continue to Studio Dashboard 🚀</span>
                  </button>
                </div>
              </div>
            ) : (
              // ─── RESOLUTION FORM ───
              <div className="space-y-6">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFC83D]/15 border border-[#FFC83D]/30 text-[#FFC83D] text-xs font-heading font-bold mb-3">
                    <span>⚡</span>
                    <span>Account Conflict Detected</span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-black font-heading text-white">
                    Link Your Creator Account
                  </h1>
                  <p className="text-xs sm:text-sm font-body text-white/60 mt-1 leading-relaxed">
                    An account already exists for <strong className="text-white font-mono">{email}</strong>.
                    Authenticate with your original login method to connect Google Sign-In and keep all your credits in one place.
                  </p>
                </div>

                {/* Split Visual: Existing vs Attempted */}
                <div className="grid grid-cols-11 items-center gap-2 p-4 rounded-2xl bg-white/[0.03] border border-white/8">
                  {/* Left: Original method */}
                  <div className="col-span-5 p-3 rounded-xl bg-white/5 border border-white/10 text-center">
                    <div className="text-xl mb-1">{existingProvider === "password" ? "🔑" : "🌐"}</div>
                    <div className="text-xs font-heading font-bold text-white truncate">
                      {existingProvider === "password" ? "Email Password" : "Google Sign-In"}
                    </div>
                    <div className="text-[10px] font-mono text-emerald-400 mt-0.5">Existing Profile</div>
                  </div>

                  {/* Center: Link connector */}
                  <div className="col-span-1 text-center text-lg text-[#FFC83D] animate-pulse">
                    🔗
                  </div>

                  {/* Right: Attempted method */}
                  <div className="col-span-5 p-3 rounded-xl bg-white/5 border border-white/10 text-center">
                    <div className="text-xl mb-1">{pendingProvider === "google.com" ? "🌐" : "🔑"}</div>
                    <div className="text-xs font-heading font-bold text-white truncate">
                      {pendingProvider === "google.com" ? "Google Account" : "Email Password"}
                    </div>
                    <div className="text-[10px] font-mono text-[#a78bff] mt-0.5">To Be Linked</div>
                  </div>
                </div>

                {/* Error Banner */}
                {errorInfo && (
                  <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-heading font-bold space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span>{errorInfo.icon || "⚠️"}</span>
                      <span>{errorInfo.title}</span>
                    </div>
                    <p className="text-[11px] font-normal leading-relaxed text-red-300">
                      {errorInfo.message}
                    </p>
                    {(errorInfo.actionLink || errorInfo.actionHref) && (
                      <div className="pt-1">
                        <Link
                          href={errorInfo.actionLink || errorInfo.actionHref}
                          className="text-[#FFC83D] hover:underline text-xs font-heading font-bold"
                        >
                          {errorInfo.actionText || errorInfo.actionLabel || "Resolve Issue →"}
                        </Link>
                      </div>
                    )}
                  </div>
                )}

                {/* Form to authorize linking with password */}
                {existingProvider === "password" ? (
                  <form onSubmit={handleLinkWithPassword} className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-heading font-bold text-white/70 uppercase tracking-wider">
                          Enter Password to Authorize Linking
                        </label>
                        <Link
                          href={`/forgot-password?email=${encodeURIComponent(email)}`}
                          className="text-[11px] font-heading font-bold text-[#FFC83D] hover:underline"
                        >
                          Forgot Password?
                        </Link>
                      </div>

                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter your existing account password"
                          className="w-full px-4 py-3 pr-11 rounded-2xl bg-black/40 border border-white/10 text-white placeholder-white/25 text-sm focus:outline-none focus:border-[#6C4DFF] transition-all font-body"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors cursor-pointer"
                        >
                          {showPassword ? "🙈" : "👁️"}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-enterprise w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#6C4DFF] via-[#7d5dfc] to-[#FF5C93] hover:brightness-110 text-white font-heading font-black text-sm tracking-wide flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_24px_rgba(108,77,255,0.4)] disabled:opacity-60 transition-all"
                    >
                      {loading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Linking Accounts...</span>
                        </>
                      ) : (
                        <span>Verify &amp; Link Google Account 🔗</span>
                      )}
                    </button>
                  </form>
                ) : (
                  <div className="space-y-3">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={handleLinkWithGoogle}
                      className="btn-enterprise w-full py-3.5 rounded-2xl bg-white hover:bg-zinc-200 text-black font-heading font-black text-sm flex items-center justify-center gap-2 cursor-pointer shadow-lg transition-all"
                    >
                      <span>Sign In with Google to Authorize Linking 🌐</span>
                    </button>
                  </div>
                )}

                <div className="pt-2 border-t border-white/8 flex items-center justify-between text-xs">
                  <Link
                    href="/login"
                    className="text-white/40 hover:text-white font-mono transition-colors"
                  >
                    ← Cancel and Return to Sign In
                  </Link>
                  <Link
                    href="/signup"
                    className="text-[#a78bff] hover:underline font-mono"
                  >
                    Use Another Email ↺
                  </Link>
                </div>
              </div>
            )}

          </div>

          <div className="flex items-center justify-center gap-6 mt-6 text-white/30 text-xs font-heading font-bold">
            <span className="flex items-center gap-1.5">🔒 Multi-Provider Security</span>
            <span className="flex items-center gap-1.5">⚡ Instant Balance Retention</span>
          </div>

        </div>
      </main>
    </div>
  );
}
