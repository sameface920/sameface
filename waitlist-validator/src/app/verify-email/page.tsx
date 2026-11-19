import { Suspense } from "react";
import type { Metadata } from "next";
import VerifyEmailClient from "./VerifyEmailClient";

export const metadata: Metadata = {
  title: "Verify Email — Sameface AI",
  description: "Verify your email address to unlock your 1,000 complimentary video creation credits on Sameface AI.",
  robots: { index: false, follow: false },
};

function VerifyEmailFallback() {
  return (
    <div className="min-h-screen bg-[#080612] text-white flex flex-col items-center justify-center">
      <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#6C4DFF] to-[#FF5C93] flex items-center justify-center p-2 mb-4 animate-pulse shadow-[0_0_30px_rgba(108,77,255,0.6)]">
        <img src="/sameface-logo.svg" alt="Sameface AI" className="w-full h-full object-contain" />
      </div>
      <div className="text-white/40 text-xs font-mono">
        Loading verification portal...
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<VerifyEmailFallback />}>
      <VerifyEmailClient />
    </Suspense>
  );
}
