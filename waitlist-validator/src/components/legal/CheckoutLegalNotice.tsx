"use client";

import React, { useState } from "react";
import Link from "next/link";
import { recordClientConsent } from "@/lib/legal/client-consent";

interface CheckoutLegalNoticeProps {
  onProceed?: () => void;
  showWaiverCheckbox?: boolean;
}

export default function CheckoutLegalNotice({
  onProceed,
  showWaiverCheckbox = process.env.NEXT_PUBLIC_EU_WITHDRAWAL_WAIVER === "true",
}: CheckoutLegalNoticeProps) {
  const [waiverAccepted, setWaiverAccepted] = useState(false);
  const [recording, setRecording] = useState(false);

  const handleCheckoutClick = async () => {
    if (showWaiverCheckbox && !waiverAccepted) return;

    if (showWaiverCheckbox && waiverAccepted) {
      setRecording(true);
      await recordClientConsent({
        type: "eu_withdrawal_waiver",
        source: "checkout",
      }).catch(() => {});
      setRecording(false);
    }

    if (onProceed) {
      onProceed();
    }
  };

  return (
    <div className="space-y-4 my-4 p-4 rounded-2xl bg-zinc-900/60 border border-white/10 text-xs font-body text-zinc-300">
      {/* Notice */}
      <p className="leading-relaxed">
        By continuing you agree to the{" "}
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
          href="/refund-policy"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#a78bff] hover:text-white underline font-bold"
        >
          Refund Policy
        </Link>
        , and that your subscription renews automatically until cancelled.
      </p>

      {/* Feature-flagged EU Withdrawal Waiver Checkbox */}
      {showWaiverCheckbox && (
        <label className="flex items-start gap-2.5 pt-2 border-t border-white/10 text-zinc-300 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={waiverAccepted}
            onChange={(e) => setWaiverAccepted(e.target.checked)}
            className="mt-0.5 rounded border-white/30 bg-white/10 accent-[#6C4DFF] cursor-pointer"
          />
          <span className="leading-relaxed">
            I want immediate access to digital content and understand I may lose my right of withdrawal once generation starts{" "}
            <span className="text-amber-300 font-mono text-[10px]">[CONFIRM with lawyer]</span>.
          </span>
        </label>
      )}

      {onProceed && (
        <button
          type="button"
          onClick={handleCheckoutClick}
          disabled={showWaiverCheckbox && !waiverAccepted}
          className="w-full mt-2 py-3 px-4 rounded-xl bg-[#6C4DFF] hover:bg-[#7b5eff] disabled:opacity-50 disabled:cursor-not-allowed text-white font-heading font-bold text-xs shadow-md transition-all cursor-pointer"
        >
          {recording ? "Confirming..." : "Continue to Secure Stripe Checkout →"}
        </button>
      )}
    </div>
  );
}
