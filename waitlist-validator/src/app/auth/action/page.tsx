import { Suspense } from "react";
import type { Metadata } from "next";
import ActionClient from "./ActionClient";

export const metadata: Metadata = {
  title: "Security Action — Sameface AI",
  description: "Verify your email or reset your Sameface AI creator account password.",
  robots: { index: false, follow: false },
};

function ActionLoadingFallback() {
  return (
    <div className="min-h-screen bg-[#080612] text-white flex flex-col items-center justify-center">
      <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#6C4DFF] to-[#FF5C93] flex items-center justify-center p-2 mb-4 animate-pulse shadow-[0_0_30px_rgba(108,77,255,0.6)]">
        <img src="/sameface-logo.svg" alt="Sameface AI" className="w-full h-full object-contain" />
      </div>
      <div className="text-white/40 text-xs font-mono">
        Securing connection to Sameface AI...
      </div>
    </div>
  );
}

export default function AuthActionPage() {
  return (
    <Suspense fallback={<ActionLoadingFallback />}>
      <ActionClient />
    </Suspense>
  );
}
