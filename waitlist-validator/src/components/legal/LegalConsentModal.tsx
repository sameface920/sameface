"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { legalConfig } from "@/config/legal";
import { checkVersionDiff } from "@/lib/legal/version-check";
import { recordDualLegalConsent } from "@/lib/legal/client-consent";

export default function LegalConsentModal() {
  const { user, profile, refreshProfile } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"first_login" | "major_reaccept" | "minor_notice" | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [minorDismissed, setMinorDismissed] = useState(false);

  useEffect(() => {
    if (!user) {
      setIsOpen(false);
      setModalMode(null);
      return;
    }

    const currentTermsVer = legalConfig.documentVersions.terms.version;
    const currentPrivacyVer = legalConfig.documentVersions.privacy.version;

    // Check user profile legal field
    const storedTermsVer = (profile as any)?.legal?.termsVersion;
    const storedPrivacyVer = (profile as any)?.legal?.privacyVersion;

    // 1. If user has never accepted legal terms (e.g. Google first login)
    if (!storedTermsVer || !storedPrivacyVer) {
      setModalMode("first_login");
      setIsOpen(true);
      return;
    }

    // 2. Check for Major Version Bumps
    const termsDiff = checkVersionDiff(storedTermsVer, currentTermsVer);
    const privacyDiff = checkVersionDiff(storedPrivacyVer, currentPrivacyVer);

    if (termsDiff.status === "major" || privacyDiff.status === "major") {
      setModalMode("major_reaccept");
      setIsOpen(true);
      return;
    }

    // 3. Check for Minor Version Bumps
    if (
      (termsDiff.status === "minor" || privacyDiff.status === "minor") &&
      !minorDismissed
    ) {
      // Check sessionStorage to avoid spamming on every route change in the same session
      const dismissed = sessionStorage.getItem("sameface_legal_minor_dismissed");
      if (!dismissed) {
        setModalMode("minor_notice");
        setIsOpen(true);
      }
    } else {
      setIsOpen(false);
      setModalMode(null);
    }
  }, [user, profile, minorDismissed]);

  const handleAccept = async () => {
    setError("");
    setLoading(true);

    try {
      const source = modalMode === "first_login" ? "google_first_login" : "reaccept";
      const res = await recordDualLegalConsent(source);

      if (!res.termsOk || !res.privacyOk) {
        setError("Unable to save consent. Please try again.");
        return;
      }

      await refreshProfile();
      setIsOpen(false);
      setModalMode(null);
    } catch (err: any) {
      setError(err.message || "Failed to record agreement.");
    } finally {
      setLoading(false);
    }
  };

  const handleDismissMinor = () => {
    setMinorDismissed(true);
    setIsOpen(false);
    sessionStorage.setItem("sameface_legal_minor_dismissed", "true");
  };

  if (!isOpen || !modalMode) return null;

  // ─── Minor Version Notice Banner ───
  if (modalMode === "minor_notice") {
    return (
      <div className="fixed bottom-4 right-4 z-50 max-w-md p-4 rounded-2xl bg-zinc-900 border border-white/15 text-white shadow-2xl animate-fade-in print:hidden">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">📄</span>
            <h4 className="font-heading font-black text-xs uppercase tracking-wider text-[#a78bff]">
              Policy Update Notice
            </h4>
          </div>
          <button
            type="button"
            onClick={handleDismissMinor}
            className="text-white/40 hover:text-white transition-colors cursor-pointer text-sm"
            aria-label="Dismiss notice"
          >
            ✕
          </button>
        </div>
        <p className="text-xs font-body text-white/70 mt-2 leading-relaxed">
          We have made routine administrative and subprocessor updates to our{" "}
          <Link href="/terms" target="_blank" className="text-[#a78bff] underline">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link href="/privacy" target="_blank" className="text-[#a78bff] underline">
            Privacy Policy
          </Link>
          .
        </p>
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={handleDismissMinor}
            className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-heading font-bold text-xs transition-colors cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    );
  }

  // ─── Blocking Modal (First Login or Major Bump) ───
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="consent-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md print:hidden"
    >
      <div className="w-full max-w-lg rounded-3xl bg-[#0e0c1c] border border-white/20 p-6 sm:p-8 shadow-[0_20px_80px_rgba(0,0,0,0.9)] animate-scale-up text-white">
        <div className="w-12 h-12 rounded-2xl bg-[#6C4DFF]/20 border border-[#6C4DFF]/40 flex items-center justify-center text-2xl mb-4">
          ⚖️
        </div>

        <h2
          id="consent-modal-title"
          className="text-2xl font-black font-heading text-white mb-2"
        >
          {modalMode === "first_login"
            ? "Welcome to Sameface"
            : "Updated Terms of Service"}
        </h2>

        <p className="text-xs sm:text-sm font-body text-white/60 leading-relaxed mb-6">
          {modalMode === "first_login"
            ? "Before entering your personal cartoon studio workspace, please review and accept our platform agreements."
            : "We have updated our Terms of Service and Privacy Policy. To continue using your Sameface workspace, please review and accept the latest version."}
        </p>

        {/* Key Points Summary */}
        <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-2 mb-6 text-xs font-body text-white/70">
          <div className="flex items-start gap-2">
            <span className="text-[#6C4DFF] font-bold">✓</span>
            <span>You retain commercial ownership of your cartoon characters and video episodes.</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-[#6C4DFF] font-bold">✓</span>
            <span>Characters created in your personal workspace are locked and never reused for others.</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-[#6C4DFF] font-bold">✓</span>
            <span>If an episode render fails on our end, credits are automatically refunded immediately.</span>
          </div>
        </div>

        {/* Required Agreement Checkbox */}
        <label className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/10 text-xs text-white/80 cursor-pointer mb-6 select-none">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5 w-4 h-4 rounded border-white/30 bg-white/10 accent-[#6C4DFF] cursor-pointer"
          />
          <span>
            I have read and agree to the{" "}
            <Link
              href="/terms"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#a78bff] hover:text-white underline font-bold"
            >
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link
              href="/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#a78bff] hover:text-white underline font-bold"
            >
              Privacy Policy
            </Link>
            .
          </span>
        </label>

        {error && (
          <div className="p-3 mb-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-heading font-bold">
            {error}
          </div>
        )}

        {/* Action Button */}
        <button
          type="button"
          onClick={handleAccept}
          disabled={!agreed || loading}
          className="w-full py-3.5 px-6 rounded-2xl bg-[#6C4DFF] hover:bg-[#7b5eff] disabled:opacity-50 disabled:cursor-not-allowed text-white font-heading font-bold text-sm shadow-[0_0_24px_rgba(108,77,255,0.4)] transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Saving Agreement...</span>
            </>
          ) : (
            <span>I Agree & Continue →</span>
          )}
        </button>
      </div>
    </div>
  );
}
