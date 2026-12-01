"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { parseAuthError } from "@/lib/auth-errors";

export default function ReAuthModal() {
  const {
    user,
    profile,
    reAuthModalState,
    closeReAuthModal,
    reauthenticateWithPassword,
    reauthenticateWithGoogle,
  } = useAuth();

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!reAuthModalState?.isOpen) {
    return null;
  }

  // Detect which providers the current user has
  const providers = profile?.providers || user?.providerData.map((p) => p.providerId) || [];
  const hasGoogle = providers.includes("google.com");
  const hasPassword = providers.includes("password");

  // Preferred mode: default to password if available, else google
  const [authMode, setAuthMode] = useState<"password" | "google">(
    hasPassword ? "password" : "google"
  );

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!password) {
      setError("Please enter your current password to confirm.");
      return;
    }

    setLoading(true);
    try {
      await reauthenticateWithPassword(password);
      setPassword("");
      // Execute the pending sensitive callback
      if (reAuthModalState.onConfirmed) {
        await reAuthModalState.onConfirmed();
      }
      closeReAuthModal();
    } catch (err: any) {
      const parsed = parseAuthError(err);
      setError(parsed.message || "Failed to verify credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSubmit = async () => {
    setError("");
    setLoading(true);
    try {
      await reauthenticateWithGoogle();
      if (reAuthModalState.onConfirmed) {
        await reAuthModalState.onConfirmed();
      }
      closeReAuthModal();
    } catch (err: any) {
      const parsed = parseAuthError(err);
      setError(parsed.message || "Google verification failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-md rounded-3xl border border-white/15 bg-[#0d0920]/95 backdrop-blur-2xl p-6 sm:p-8 shadow-[0_25px_80px_rgba(0,0,0,0.85)] overflow-hidden">
        {/* Glow ambient accent */}
        <div className="absolute -top-20 -right-20 w-44 h-44 bg-[#6C4DFF]/25 blur-3xl rounded-full pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-44 h-44 bg-[#FF5C93]/20 blur-3xl rounded-full pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-start justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-xl shadow-[0_0_15px_rgba(245,158,11,0.3)]">
              🛡️
            </div>
            <div>
              <div className="text-[10px] font-mono text-[#FFC83D] uppercase tracking-wider font-bold">
                Security Checkpoint
              </div>
              <h3 className="text-lg font-black font-heading text-white leading-tight">
                Re-Authentication Required
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={closeReAuthModal}
            disabled={loading}
            className="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/10 text-white/50 hover:text-white flex items-center justify-center transition-colors cursor-pointer text-sm"
          >
            ✕
          </button>
        </div>

        {/* Action Description */}
        <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/8 mb-5 space-y-1">
          <div className="text-[11px] font-mono text-white/40 uppercase">Action Requested</div>
          <div className="text-xs font-heading font-bold text-white flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF5C93] animate-pulse" />
            <span>{reAuthModalState.actionTitle}</span>
          </div>
          {reAuthModalState.description && (
            <p className="text-[11px] font-body text-white/60 leading-relaxed pt-0.5">
              {reAuthModalState.description}
            </p>
          )}
        </div>

        <p className="text-xs font-body text-white/70 mb-5 leading-relaxed">
          For your protection, enter your credentials to confirm you are the owner of{" "}
          <strong className="text-white">{user?.email || "this account"}</strong>.
        </p>

        {/* Multi-provider tabs if user has both Google and Password */}
        {hasGoogle && hasPassword && (
          <div className="flex p-1 rounded-xl bg-white/5 border border-white/8 mb-4 text-xs font-heading font-bold">
            <button
              type="button"
              onClick={() => {
                setAuthMode("password");
                setError("");
              }}
              className={`flex-1 py-2 rounded-lg transition-all cursor-pointer ${
                authMode === "password"
                  ? "bg-[#6C4DFF] text-white shadow-sm"
                  : "text-white/40 hover:text-white"
              }`}
            >
              🔑 Password
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode("google");
                setError("");
              }}
              className={`flex-1 py-2 rounded-lg transition-all cursor-pointer ${
                authMode === "google"
                  ? "bg-[#6C4DFF] text-white shadow-sm"
                  : "text-white/40 hover:text-white"
              }`}
            >
              🌐 Google
            </button>
          </div>
        )}

        {/* Error Banner */}
        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-heading font-bold flex items-center gap-2 mb-4 animate-fade-in">
            <span>⚠️</span>
            <span className="flex-1">{error}</span>
          </div>
        )}

        {/* Password Re-Auth Form */}
        {authMode === "password" && (
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-heading font-bold text-white/70 uppercase tracking-wider mb-1.5">
                Current Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoFocus
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full px-4 py-3 pr-11 rounded-2xl bg-black/40 border border-white/10 text-white placeholder-white/25 text-sm focus:outline-none focus:border-[#6C4DFF] transition-all font-body"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors cursor-pointer text-sm"
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={closeReAuthModal}
                disabled={loading}
                className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white text-xs font-heading font-bold transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#6C4DFF] to-[#FF5C93] hover:brightness-110 text-white font-heading font-black text-xs tracking-wide flex items-center justify-center gap-1.5 cursor-pointer shadow-[0_0_20px_rgba(108,77,255,0.4)] disabled:opacity-50 transition-all"
              >
                {loading ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <span>Verify &amp; Continue →</span>
                )}
              </button>
            </div>
          </form>
        )}

        {/* Google Re-Auth */}
        {authMode === "google" && (
          <div className="space-y-4">
            <button
              type="button"
              disabled={loading}
              onClick={handleGoogleSubmit}
              className="w-full py-3.5 rounded-2xl bg-white hover:bg-zinc-200 text-black font-heading font-black text-xs tracking-wide flex items-center justify-center gap-2 cursor-pointer shadow-lg transition-all disabled:opacity-50"
            >
              <svg width="16" height="16" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span>{loading ? "Verifying with Google..." : "Confirm Identity with Google"}</span>
            </button>

            <button
              type="button"
              onClick={closeReAuthModal}
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white text-xs font-heading font-bold transition-all cursor-pointer"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
