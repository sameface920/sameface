"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { parseAuthError } from "@/lib/auth-errors";

export default function SecuritySettings() {
  const router = useRouter();
  const {
    user,
    profile,
    isRecentAuth,
    changePassword,
    changeEmail,
    deleteAccount,
    triggerReAuth,
    logout,
  } = useAuth();

  // Freshness check state
  const [isFresh, setIsFresh] = useState<boolean | null>(null);
  const [checkingFreshness, setCheckingFreshness] = useState(false);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  // Email change state
  const [newEmail, setNewEmail] = useState("");
  const [emailCurrentPassword, setEmailCurrentPassword] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailSuccess, setEmailSuccess] = useState(false);
  const [emailError, setEmailError] = useState("");

  // Check auth freshness on mount
  useEffect(() => {
    checkFreshness();
  }, []);

  const checkFreshness = async () => {
    setCheckingFreshness(true);
    try {
      const fresh = await isRecentAuth(300); // 5 minutes
      setIsFresh(fresh);
    } catch {
      setIsFresh(false);
    } finally {
      setCheckingFreshness(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess(false);

    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    setPasswordLoading(true);
    try {
      await changePassword(currentPassword, newPassword);
      setPasswordSuccess(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setIsFresh(true);
    } catch (err: any) {
      const parsed = parseAuthError(err);
      if (err.code === "auth/requires-recent-login") {
        // Trigger modal re-auth
        triggerReAuth({
          actionTitle: "Update Studio Password",
          description: "Confirm your identity to finalize changing your master password.",
          onConfirmed: async () => {
            // Retry after re-auth
            await changePassword("", newPassword);
            setPasswordSuccess(true);
            setIsFresh(true);
          },
        });
      } else {
        setPasswordError(parsed.message || "Failed to update password.");
      }
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleEmailChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError("");
    setEmailSuccess(false);

    if (!newEmail.trim() || !newEmail.includes("@")) {
      setEmailError("Please enter a valid email address.");
      return;
    }

    setEmailLoading(true);
    try {
      await changeEmail(newEmail, emailCurrentPassword);
      setEmailSuccess(true);
      setNewEmail("");
      setEmailCurrentPassword("");
      setIsFresh(true);
    } catch (err: any) {
      const parsed = parseAuthError(err);
      if (err.code === "auth/requires-recent-login") {
        triggerReAuth({
          actionTitle: "Update Studio Email",
          description: `Confirm your identity before changing your account email to ${newEmail}.`,
          onConfirmed: async () => {
            await changeEmail(newEmail, "");
            setEmailSuccess(true);
            setIsFresh(true);
          },
        });
      } else {
        setEmailError(parsed.message || "Failed to update email.");
      }
    } finally {
      setEmailLoading(false);
    }
  };

  const handleDeleteAccount = () => {
    triggerReAuth({
      actionTitle: "Permanently Delete Studio Account",
      description:
        "CRITICAL: This action will permanently erase your profile, all 1,000 complimentary credits, generation history, and saved characters. This cannot be undone.",
      onConfirmed: async () => {
        try {
          await deleteAccount();
          router.push("/signup");
        } catch (err: any) {
          const parsed = parseAuthError(err);
          alert(parsed.message || "Failed to delete account.");
        }
      },
    });
  };

  const providers = profile?.providers || user?.providerData.map((p) => p.providerId) || [];
  const hasGoogle = providers.includes("google.com");
  const hasPassword = providers.includes("password");

  return (
    <div className="space-y-8 animate-fade-in max-w-4xl">
      {/* Header Banner */}
      <div className="relative rounded-3xl border border-white/10 bg-gradient-to-r from-[#170e38] via-[#0d0920] to-black p-6 sm:p-8 shadow-2xl overflow-hidden">
        <div className="absolute -top-16 -right-16 w-48 h-48 bg-[#6C4DFF]/25 blur-3xl rounded-full pointer-events-none" />

        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-mono font-bold mb-3">
              <span>🛡️</span>
              <span>Enterprise Identity &amp; Re-Auth Protection</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black font-heading text-white">
              Security &amp; Sensitive Actions
            </h1>
            <p className="text-xs sm:text-sm font-body text-white/60 mt-1 max-w-xl leading-relaxed">
              Sensitive operations (password updates, email modifications, and account deletion) require step-up re-authentication to protect your studio credits and character identities.
            </p>
          </div>

          {/* Session Freshness Status Badge */}
          <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 shrink-0 text-right sm:text-center min-w-[200px]">
            <div className="text-[10px] font-mono uppercase text-white/40 mb-1">Session Freshness</div>
            <div className="flex items-center justify-end sm:justify-center gap-2 font-heading font-black text-xs">
              {checkingFreshness ? (
                <span className="text-white/50 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full border-2 border-white/40 border-t-transparent animate-spin" />
                  Verifying...
                </span>
              ) : isFresh ? (
                <span className="text-emerald-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
                  Fresh (&lt; 5m) · Verified
                </span>
              ) : (
                <span className="text-amber-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  Stale · Re-Auth Required
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={checkFreshness}
              className="mt-2 text-[10px] font-mono text-[#a78bff] hover:text-white underline cursor-pointer"
            >
              Re-check Freshness ↺
            </button>
          </div>
        </div>
      </div>

      {/* Grid: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* ── CARD 1: CHANGE MASTER PASSWORD ── */}
        <div className="rounded-3xl border border-white/10 bg-zinc-950/80 backdrop-blur-xl p-6 sm:p-7 shadow-xl space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#6C4DFF]/15 border border-[#6C4DFF]/30 flex items-center justify-center text-xl shadow-[0_0_15px_rgba(108,77,255,0.3)]">
              🔑
            </div>
            <div>
              <h2 className="text-base font-black font-heading text-white">
                Change Studio Password
              </h2>
              <p className="text-xs text-white/50 font-body">
                Re-authenticates your session and updates your master login.
              </p>
            </div>
          </div>

          {passwordSuccess && (
            <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-heading font-bold flex items-center gap-2 animate-fade-in">
              <span>✓</span>
              <span>Master password successfully updated! Session re-authenticated.</span>
            </div>
          )}

          {passwordError && (
            <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-heading font-bold flex items-center gap-2 animate-fade-in">
              <span>⚠️</span>
              <span>{passwordError}</span>
            </div>
          )}

          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div>
              <label className="block text-xs font-heading font-bold text-white/70 uppercase tracking-wider mb-1">
                Current Password (Re-Auth)
              </label>
              <input
                type={showPasswords ? "text" : "password"}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-white/25 text-xs focus:outline-none focus:border-[#6C4DFF] font-body"
              />
            </div>

            <div>
              <label className="block text-xs font-heading font-bold text-white/70 uppercase tracking-wider mb-1">
                New Password (Min 8 chars)
              </label>
              <input
                type={showPasswords ? "text" : "password"}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new master password"
                className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-white/25 text-xs focus:outline-none focus:border-[#6C4DFF] font-body"
              />
            </div>

            <div>
              <label className="block text-xs font-heading font-bold text-white/70 uppercase tracking-wider mb-1">
                Confirm New Password
              </label>
              <input
                type={showPasswords ? "text" : "password"}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-white/25 text-xs focus:outline-none focus:border-[#6C4DFF] font-body"
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 text-xs text-white/50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showPasswords}
                  onChange={(e) => setShowPasswords(e.target.checked)}
                  className="rounded border-white/20 bg-white/5 text-[#6C4DFF]"
                />
                <span>Show passwords</span>
              </label>

              <button
                type="submit"
                disabled={passwordLoading}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#6C4DFF] to-[#FF5C93] hover:brightness-110 text-white font-heading font-black text-xs tracking-wide flex items-center gap-1.5 cursor-pointer shadow-md disabled:opacity-50"
              >
                {passwordLoading ? (
                  <>
                    <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <span>Update Password 🔒</span>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* ── CARD 2: UPDATE STUDIO EMAIL ── */}
        <div className="rounded-3xl border border-white/10 bg-zinc-950/80 backdrop-blur-xl p-6 sm:p-7 shadow-xl space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-xl shadow-[0_0_15px_rgba(59,130,246,0.3)]">
              ✉️
            </div>
            <div>
              <h2 className="text-base font-black font-heading text-white">
                Update Primary Email
              </h2>
              <p className="text-xs text-white/50 font-body">
                Current email: <strong className="text-white font-mono">{user?.email}</strong>
              </p>
            </div>
          </div>

          {emailSuccess && (
            <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-heading font-bold flex items-center gap-2 animate-fade-in">
              <span>✓</span>
              <span>Verification email sent to confirm the new address!</span>
            </div>
          )}

          {emailError && (
            <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-heading font-bold flex items-center gap-2 animate-fade-in">
              <span>⚠️</span>
              <span>{emailError}</span>
            </div>
          )}

          <form onSubmit={handleEmailChange} className="space-y-4">
            <div>
              <label className="block text-xs font-heading font-bold text-white/70 uppercase tracking-wider mb-1">
                New Email Address
              </label>
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="new-creator@example.com"
                className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-white/25 text-xs focus:outline-none focus:border-[#6C4DFF] font-body"
              />
            </div>

            {hasPassword && (
              <div>
                <label className="block text-xs font-heading font-bold text-white/70 uppercase tracking-wider mb-1">
                  Current Password for Re-Auth
                </label>
                <input
                  type="password"
                  required
                  value={emailCurrentPassword}
                  onChange={(e) => setEmailCurrentPassword(e.target.value)}
                  placeholder="Verify password to change email"
                  className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-white/25 text-xs focus:outline-none focus:border-[#6C4DFF] font-body"
                />
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={emailLoading}
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-heading font-black text-xs tracking-wide flex items-center gap-1.5 cursor-pointer shadow-md disabled:opacity-50"
              >
                {emailLoading ? (
                  <>
                    <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <span>Verify &amp; Change Email ✉️</span>
                )}
              </button>
            </div>
          </form>
        </div>

      </div>

      {/* ── CARD 3: CONNECTED PROVIDERS & SESSIONS ── */}
      <div className="rounded-3xl border border-white/10 bg-zinc-950/80 backdrop-blur-xl p-6 sm:p-7 shadow-xl space-y-4">
        <h2 className="text-base font-black font-heading text-white flex items-center gap-2">
          <span>🌐</span>
          <span>Connected Identity Providers</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-lg">
                🌐
              </div>
              <div>
                <div className="text-xs font-heading font-bold text-white">Google OAuth</div>
                <div className="text-[10px] font-mono text-white/40">
                  {hasGoogle ? "Linked & Active" : "Not connected"}
                </div>
              </div>
            </div>
            {hasGoogle ? (
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono font-bold">
                ✓ Connected
              </span>
            ) : (
              <Link
                href="/auth/link-account"
                className="text-[11px] font-heading font-bold text-[#FFC83D] hover:underline"
              >
                + Connect Google
              </Link>
            )}
          </div>

          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-lg">
                🔑
              </div>
              <div>
                <div className="text-xs font-heading font-bold text-white">Email &amp; Password</div>
                <div className="text-[10px] font-mono text-white/40">
                  {hasPassword ? "Active Password" : "Not configured"}
                </div>
              </div>
            </div>
            {hasPassword ? (
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono font-bold">
                ✓ Active
              </span>
            ) : (
              <Link
                href="/auth/link-account"
                className="text-[11px] font-heading font-bold text-[#FFC83D] hover:underline"
              >
                + Add Password
              </Link>
            )}
          </div>
        </div>

        {/* Global session revoke */}
        <div className="pt-3 border-t border-white/8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <p className="text-xs font-body text-white/50">
            Lost a device or want to log out from all studio sessions?
          </p>
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.push("/login");
            }}
            className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-heading font-bold text-xs transition-colors cursor-pointer"
          >
            Revoke All Active Sessions 🚪
          </button>
        </div>
      </div>

      {/* ── CARD 4: CRITICAL DANGER ZONE ── */}
      <div className="rounded-3xl border border-red-500/30 bg-red-950/20 backdrop-blur-xl p-6 sm:p-7 shadow-xl space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-red-500/20 border border-red-500/40 flex items-center justify-center text-xl text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.3)]">
            ⚠️
          </div>
          <div>
            <h2 className="text-base font-black font-heading text-red-400">
              Danger Zone — Permanent Studio Deletion
            </h2>
            <p className="text-xs text-red-200/60 font-body">
              Protected by mandatory step-up re-authentication.
            </p>
          </div>
        </div>

        <p className="text-xs font-body text-red-200/70 leading-relaxed">
          Deleting your creator account will permanently wipe all stored character seeds, facial consistency tokens, your 1,000 complimentary credits, and all rendered episode clips. This action is irreversible.
        </p>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={handleDeleteAccount}
            className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-heading font-black text-xs tracking-wide shadow-lg shadow-red-600/30 transition-all cursor-pointer hover:scale-105 active:scale-95"
          >
            Delete Studio Account &amp; Wipe Data 🗑️
          </button>
        </div>
      </div>
    </div>
  );
}
