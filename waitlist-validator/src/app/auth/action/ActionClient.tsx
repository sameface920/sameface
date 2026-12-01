"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  verifyPasswordResetCode,
  confirmPasswordReset,
  applyActionCode,
  checkActionCode,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { SAMEFACE_BRAND } from "@/config/sameface";
import { useAuth } from "@/context/AuthContext";
import * as Sentry from "@sentry/nextjs";


type ActionMode = "resetPassword" | "verifyEmail" | "recoverEmail" | "unknown";

export default function ActionClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { formatAuthError } = useAuth();

  const mode = (searchParams.get("mode") as ActionMode) || "unknown";
  const oobCode = searchParams.get("oobCode") || "";
  const continueUrl = searchParams.get("continueUrl") || "/dashboard";

  // State
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [accountEmail, setAccountEmail] = useState("");

  // Password reset state
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submittingPassword, setSubmittingPassword] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  // Email verification state
  const [verifySuccess, setVerifySuccess] = useState(false);

  // Email recovery state
  const [recoverySuccess, setRecoverySuccess] = useState(false);
  const [recoveredEmail, setRecoveredEmail] = useState("");

  // Process the action code on load
  useEffect(() => {
    if (!oobCode) {
      setError("No valid action security code was provided in the link.");
      setLoading(false);
      return;
    }

    const processAction = async () => {
      try {
        if (mode === "resetPassword") {
          // Verify code and get associated email
          const email = await verifyPasswordResetCode(auth, oobCode);
          setAccountEmail(email);
          setLoading(false);
        } else if (mode === "verifyEmail") {
          // Apply verification code
          await applyActionCode(auth, oobCode);
          setVerifySuccess(true);
          setLoading(false);
        } else if (mode === "recoverEmail") {
          // Check and apply recovery code
          const info = await checkActionCode(auth, oobCode);
          const restoredEmail = info.data.email || "";
          setRecoveredEmail(restoredEmail);
          await applyActionCode(auth, oobCode);
          setRecoverySuccess(true);
          setLoading(false);
        } else {
          setError(`Unsupported or unrecognized action mode: "${mode}".`);
          setLoading(false);
        }
      } catch (err: any) {
        Sentry.captureException(err);
        if (err.code === "auth/invalid-action-code") {
          setError("This link has expired or has already been used. Please request a new one.");
        } else if (err.code === "auth/expired-action-code") {
          setError("This security link has expired. For your protection, links are only valid for a limited time.");
        } else if (err.code === "auth/user-disabled") {
          setError("This account has been disabled. Please contact support at work@sameface.in.");
        } else {
          setError(formatAuthError(err));
        }
        setLoading(false);
      }
    };

    processAction();
  }, [mode, oobCode, formatAuthError]);

  // Handle password reset submission
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match. Please re-enter.");
      return;
    }

    setSubmittingPassword(true);
    try {
      await confirmPasswordReset(auth, oobCode, newPassword);
      setResetSuccess(true);
    } catch (err: any) {
      setError(formatAuthError(err));
    } finally {
      setSubmittingPassword(false);
    }
  };

  // Password strength calculation
  const getPasswordStrength = () => {
    if (!newPassword) return { score: 0, label: "Empty", color: "bg-white/10" };
    let score = 0;
    if (newPassword.length >= 8) score++;
    if (newPassword.length >= 12) score++;
    if (/[0-9]/.test(newPassword)) score++;
    if (/[^A-Za-z0-9]/.test(newPassword)) score++;
    if (/[A-Z]/.test(newPassword) && /[a-z]/.test(newPassword)) score++;

    if (score <= 2) return { score: 1, label: "Weak", color: "bg-red-500" };
    if (score <= 3) return { score: 2, label: "Good", color: "bg-amber-400" };
    if (score <= 4) return { score: 3, label: "Strong", color: "bg-emerald-400" };
    return { score: 4, label: "Enterprise Secure", color: "bg-[#6C4DFF]" };
  };

  const strength = getPasswordStrength();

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
              Creator Studio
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
        <div className="w-full max-w-md">

          {/* Card Container */}
          <div className="glass-dark rounded-3xl border border-white/10 p-7 sm:p-9 shadow-2xl relative overflow-hidden">
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#6C4DFF]/20 blur-3xl rounded-full pointer-events-none" />

            {/* ─── LOADING STATE ─── */}
            {loading && (
              <div className="py-12 text-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#6C4DFF] to-[#FF5C93] flex items-center justify-center p-2 mx-auto animate-pulse shadow-[0_0_30px_rgba(108,77,255,0.5)]">
                  <img src={SAMEFACE_BRAND.logo} alt="Loading" className="w-full h-full object-contain" />
                </div>
                <div>
                  <h3 className="text-white font-heading font-bold text-base">Verifying Security Code...</h3>
                  <p className="text-white/40 text-xs font-mono mt-1">Contacting SameFace AI Identity Authority</p>
                </div>
              </div>
            )}

            {/* ─── ERROR STATE ─── */}
            {!loading && error && (
              <div className="py-4 text-center space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-red-500/15 border-2 border-red-500/40 flex items-center justify-center text-3xl mx-auto shadow-[0_0_30px_rgba(239,68,68,0.3)]">
                  ⚠️
                </div>
                <h3 className="text-xl font-heading font-bold text-white">Action Link Invalid</h3>
                <p className="text-xs sm:text-sm font-body text-white/60 leading-relaxed max-w-sm mx-auto">
                  {error}
                </p>
                <div className="pt-4 flex flex-col gap-2.5">
                  <Link
                    href="/forgot-password"
                    className="btn-enterprise w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#6C4DFF] to-[#FF5C93] text-white font-heading font-bold text-xs sm:text-sm text-center shadow-[0_0_20px_rgba(108,77,255,0.4)]"
                  >
                    Request New Reset Link →
                  </Link>
                  <Link
                    href="/login"
                    className="w-full py-3 rounded-2xl border border-white/10 hover:bg-white/5 text-white/80 hover:text-white font-heading font-bold text-xs text-center transition-all"
                  >
                    Return to Sign In
                  </Link>
                </div>
              </div>
            )}

            {/* ─── MODE 1: RESET PASSWORD FORM ─── */}
            {!loading && !error && mode === "resetPassword" && !resetSuccess && (
              <div className="space-y-6">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#6C4DFF]/15 border border-[#6C4DFF]/30 text-[#a78bff] text-xs font-heading font-bold mb-3">
                    <span>🔒</span>
                    <span>Secure Password Update</span>
                  </div>
                  <h2 className="text-2xl font-black font-heading text-white">
                    Set New Password
                  </h2>
                  <p className="text-xs sm:text-sm font-body text-white/55 mt-1">
                    Choose a strong password for <strong className="text-white">{accountEmail}</strong>.
                  </p>
                </div>

                <form onSubmit={handleResetPassword} className="space-y-4">
                  {/* New Password */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-heading font-bold text-white/70 uppercase tracking-wider">
                        New Password
                      </label>
                      {newPassword && (
                        <span className="text-[11px] font-heading font-bold text-white/50">
                          Strength: <strong className="text-white">{strength.label}</strong>
                        </span>
                      )}
                    </div>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="At least 8 characters"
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

                    {/* Strength meter */}
                    {newPassword && (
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

                  {/* Confirm Password */}
                  <div>
                    <label className="block text-xs font-heading font-bold text-white/70 uppercase tracking-wider mb-1.5">
                      Confirm New Password
                    </label>
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your password"
                      className="w-full px-4 py-3 rounded-2xl bg-black/40 border border-white/10 text-white placeholder-white/25 text-sm focus:outline-none focus:border-[#6C4DFF] transition-all font-body"
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={submittingPassword}
                    className="btn-enterprise w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#6C4DFF] via-[#7d5dfc] to-[#FF5C93] hover:brightness-110 text-white font-heading font-black text-sm tracking-wide flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_24px_rgba(108,77,255,0.4)] disabled:opacity-60 transition-all mt-6"
                  >
                    {submittingPassword ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Updating Password...</span>
                      </>
                    ) : (
                      <span>Save New Password &amp; Sign In ✓</span>
                    )}
                  </button>
                </form>
              </div>
            )}

            {/* ─── MODE 1: RESET PASSWORD SUCCESS ─── */}
            {!loading && mode === "resetPassword" && resetSuccess && (
              <div className="py-4 text-center space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-3xl mx-auto shadow-[0_0_30px_rgba(52,211,153,0.4)]">
                  ✓
                </div>
                <h3 className="text-2xl font-heading font-black text-white">
                  Password Updated!
                </h3>
                <p className="text-xs sm:text-sm font-body text-white/60 leading-relaxed max-w-sm mx-auto">
                  Your SameFace AI studio credentials have been successfully updated. You can now sign in with your new password.
                </p>
                <div className="pt-4">
                  <Link
                    href="/login"
                    className="btn-enterprise inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#6C4DFF] to-[#FF5C93] text-white font-heading font-bold text-sm shadow-[0_0_20px_rgba(108,77,255,0.4)]"
                  >
                    <span>Sign In to Studio Now →</span>
                  </Link>
                </div>
              </div>
            )}

            {/* ─── MODE 2: EMAIL VERIFICATION SUCCESS ─── */}
            {!loading && mode === "verifyEmail" && verifySuccess && (
              <div className="py-4 text-center space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-3xl mx-auto shadow-[0_0_30px_rgba(52,211,153,0.5)]">
                  🎉
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-heading font-bold">
                  ✓ Email Verified &amp; Activated
                </div>
                <h3 className="text-2xl font-heading font-black text-white">
                  Welcome to Sameface AI!
                </h3>
                <p className="text-xs sm:text-sm font-body text-white/60 leading-relaxed max-w-sm mx-auto">
                  Your creator email is confirmed. Your 1,000 welcome credits are unlocked and ready in your creator studio wallet.
                </p>

                {/* Reward pill */}
                <div className="p-4 rounded-2xl border border-[#FFC83D]/30 bg-[#FFC83D]/10 flex items-center justify-between text-left my-2">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">⚡</span>
                    <div>
                      <div className="text-[10px] font-heading font-bold text-[#FFC83D] uppercase">Welcome Credits</div>
                      <div className="text-sm font-heading font-black text-white">1,000 Free Video Credits</div>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FFC83D] text-black text-[10px] font-bold font-mono">
                    READY
                  </span>
                </div>

                <div className="pt-4 flex flex-col gap-2.5">
                  <Link
                    href="/dashboard"
                    className="btn-enterprise inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#6C4DFF] to-[#FF5C93] text-white font-heading font-bold text-sm shadow-[0_0_20px_rgba(108,77,255,0.4)]"
                  >
                    <span>Launch Studio Dashboard 🚀</span>
                  </Link>
                </div>
              </div>
            )}

            {/* ─── MODE 3: EMAIL RECOVERY SUCCESS ─── */}
            {!loading && mode === "recoverEmail" && recoverySuccess && (
              <div className="py-4 text-center space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-blue-500/20 border-2 border-blue-400 flex items-center justify-center text-3xl mx-auto shadow-[0_0_30px_rgba(59,130,246,0.4)]">
                  🛡️
                </div>
                <h3 className="text-2xl font-heading font-black text-white">
                  Account Email Restored
                </h3>
                <p className="text-xs sm:text-sm font-body text-white/60 leading-relaxed max-w-sm mx-auto">
                  Your primary studio email has been successfully restored to <strong className="text-white">{recoveredEmail}</strong>.
                </p>
                <div className="pt-4 flex flex-col gap-2.5">
                  <Link
                    href="/forgot-password"
                    className="btn-enterprise w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#6C4DFF] to-[#FF5C93] text-white font-heading font-bold text-xs sm:text-sm text-center shadow-[0_0_20px_rgba(108,77,255,0.4)]"
                  >
                    Reset Account Password
                  </Link>
                  <Link
                    href="/login"
                    className="w-full py-3 rounded-2xl border border-white/10 hover:bg-white/5 text-white/80 hover:text-white font-heading font-bold text-xs text-center transition-all"
                  >
                    Return to Sign In
                  </Link>
                </div>
              </div>
            )}

          </div>

          {/* Footer Security Badges */}
          <div className="flex items-center justify-center gap-6 mt-8 text-white/35 text-xs font-heading font-bold">
            <span className="flex items-center gap-1.5">🔒 256-Bit TLS</span>
            <span className="flex items-center gap-1.5">🛡️ Zero-Knowledge Verification</span>
          </div>

        </div>
      </main>
    </div>
  );
}
