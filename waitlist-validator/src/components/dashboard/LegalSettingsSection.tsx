"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { toggleMarketingConsent } from "@/lib/legal/client-consent";

export default function LegalSettingsSection() {
  const { user, profile, triggerReAuth, deleteAccount } = useAuth();
  const [marketingSubscribed, setMarketingSubscribed] = useState(
    Boolean((profile as any)?.preferences?.marketingEmails ?? false)
  );
  const [togglingMarketing, setTogglingMarketing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  const legalInfo = (profile as any)?.legal;
  const termsVersion = legalInfo?.termsVersion || "Not recorded";
  const privacyVersion = legalInfo?.privacyVersion || "Not recorded";
  let acceptedDateString = "Pending acceptance";

  if (legalInfo?.acceptedAt) {
    try {
      const date = legalInfo.acceptedAt.toDate
        ? legalInfo.acceptedAt.toDate()
        : new Date(legalInfo.acceptedAt);
      acceptedDateString = date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      acceptedDateString = "Recorded";
    }
  }

  // 1-Click Marketing Consent Toggle
  const handleMarketingToggle = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextState = e.target.checked;
    setMarketingSubscribed(nextState);
    setTogglingMarketing(true);

    try {
      await toggleMarketingConsent(nextState);
    } catch (err) {
      // Revert if error
      setMarketingSubscribed(!nextState);
    } finally {
      setTogglingMarketing(false);
    }
  };

  // In-app Data Export (DSAR Tool)
  const handleDataExport = async () => {
    setExporting(true);
    setExportSuccess(false);

    try {
      const exportData = {
        exportedAt: new Date().toISOString(),
        user: {
          uid: user?.uid,
          email: user?.email,
          displayName: user?.displayName || profile?.displayName,
          plan: profile?.plan || "free",
          credits: profile?.credits || 1000,
        },
        legalConsents: {
          termsVersion,
          privacyVersion,
          acceptedDate: acceptedDateString,
          marketingSubscribed,
        },
        workspace: {
          note: "Character assets, prompts, and episode files can be downloaded directly from the studio workspace.",
        },
      };

      const blob = new Blob([JSON.stringify(exportData, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `sameface-data-export-${user?.uid || "user"}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setExportSuccess(true);
    } finally {
      setExporting(false);
    }
  };

  // Account Deletion Flow
  const handleDeleteAccountClick = () => {
    triggerReAuth({
      actionTitle: "Delete Account Permanently",
      description:
        "This will permanently delete your workspace, characters, scripts, and video history. This action cannot be undone.",
      onConfirmed: async () => {
        await deleteAccount();
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-3xl bg-zinc-950/80 border border-white/10 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-2xl">⚖️</span>
          <div>
            <h3 className="text-lg font-black font-heading text-white">
              Legal & Privacy Center
            </h3>
            <p className="text-xs font-body text-zinc-400">
              Manage your legal agreements, data protection tools, and consent records.
            </p>
          </div>
        </div>

        {/* Accepted Document Versions Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-6">
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/8">
            <span className="text-[10px] font-mono uppercase text-zinc-500 block mb-1">
              Terms of Service
            </span>
            <span className="text-sm font-bold text-white block">
              v{termsVersion}
            </span>
            <Link
              href="/terms"
              target="_blank"
              className="text-xs text-[#a78bff] hover:underline mt-1 inline-block"
            >
              View Document →
            </Link>
          </div>

          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/8">
            <span className="text-[10px] font-mono uppercase text-zinc-500 block mb-1">
              Privacy Policy
            </span>
            <span className="text-sm font-bold text-white block">
              v{privacyVersion}
            </span>
            <Link
              href="/privacy"
              target="_blank"
              className="text-xs text-[#a78bff] hover:underline mt-1 inline-block"
            >
              View Document →
            </Link>
          </div>

          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/8">
            <span className="text-[10px] font-mono uppercase text-zinc-500 block mb-1">
              Accepted Date
            </span>
            <span className="text-sm font-bold text-emerald-400 block">
              {acceptedDateString}
            </span>
            <span className="text-xs text-zinc-400 mt-1 inline-block">
              Recorded in audit ledger
            </span>
          </div>
        </div>

        {/* Policy Quick Links */}
        <div className="pt-4 border-t border-white/8 flex flex-wrap gap-4 text-xs font-heading font-bold text-zinc-400">
          <Link href="/acceptable-use" target="_blank" className="hover:text-white transition-colors underline">
            Acceptable Use Policy
          </Link>
          <span>•</span>
          <Link href="/refund-policy" target="_blank" className="hover:text-white transition-colors underline">
            Refund Policy
          </Link>
          <span>•</span>
          <Link href="/cookies" target="_blank" className="hover:text-white transition-colors underline">
            Cookie Notice
          </Link>
          <span>•</span>
          <Link href="/legal" target="_blank" className="hover:text-white transition-colors underline">
            Legal Center (All Documents)
          </Link>
        </div>
      </div>

      {/* Communications Preferences (1-Click Withdrawal) */}
      <div className="p-6 rounded-3xl bg-zinc-950/80 border border-white/10">
        <h4 className="text-base font-bold font-heading text-white mb-2">
          Email Preferences & Marketing Consent
        </h4>
        <p className="text-xs font-body text-zinc-400 mb-4 leading-relaxed">
          Transactional emails (password resets, billing receipts) are required to operate your account. You can opt in or withdraw consent from optional marketing emails with one click.
        </p>

        <label className="flex items-center justify-between p-3.5 rounded-2xl bg-white/[0.03] border border-white/8 cursor-pointer hover:bg-white/[0.05] transition-colors">
          <div>
            <span className="text-sm font-bold text-white block">
              Product Announcements & Creator Tips
            </span>
            <span className="text-[11px] text-zinc-400">
              Receive updates on new cartoon styles, voice models, and tutorials.
            </span>
          </div>
          <input
            type="checkbox"
            checked={marketingSubscribed}
            onChange={handleMarketingToggle}
            disabled={togglingMarketing}
            className="w-4 h-4 rounded border-white/30 bg-white/10 accent-[#6C4DFF] cursor-pointer"
          />
        </label>
      </div>

      {/* Data Subject Rights (DSAR) Actions: Export & Delete */}
      <div className="p-6 rounded-3xl bg-zinc-950/80 border border-white/10">
        <h4 className="text-base font-bold font-heading text-white mb-2">
          Your Data Subject Rights (Export & Deletion)
        </h4>
        <p className="text-xs font-body text-zinc-400 mb-6 leading-relaxed">
          Under data protection laws, you have the right to request a complete copy of your personal data or initiate permanent account erasure.
        </p>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
          <button
            type="button"
            onClick={handleDataExport}
            disabled={exporting}
            className="px-5 py-2.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-white font-heading font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all"
          >
            {exporting ? "Generating Export..." : "📥 Export My Account Data"}
          </button>

          <button
            type="button"
            onClick={handleDeleteAccountClick}
            className="px-5 py-2.5 rounded-xl border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-400 font-heading font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all"
          >
            🗑️ Request Permanent Account Deletion
          </button>
        </div>

        {exportSuccess && (
          <p className="mt-3 text-xs text-emerald-400 font-bold">
            ✓ Data export downloaded successfully.
          </p>
        )}
      </div>
    </div>
  );
}
