import { Suspense } from "react";
import type { Metadata } from "next";
import LinkAccountClient from "./LinkAccountClient";

export const metadata: Metadata = {
  title: "Link Creator Account — Sameface AI",
  description: "Unify and link your Google and Email creator credentials on Sameface AI.",
  robots: { index: false, follow: false },
};

function LinkAccountFallback() {
  return (
    <div className="min-h-screen bg-[#080612] text-white flex flex-col items-center justify-center">
      <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#6C4DFF] to-[#FF5C93] flex items-center justify-center p-2 mb-4 animate-pulse shadow-[0_0_30px_rgba(108,77,255,0.6)]">
        <img src="/sameface-logo.svg" alt="Sameface AI" className="w-full h-full object-contain" />
      </div>
      <div className="text-white/40 text-xs font-mono">
        Loading Account Resolver...
      </div>
    </div>
  );
}

export default function LinkAccountPage() {
  return (
    <Suspense fallback={<LinkAccountFallback />}>
      <LinkAccountClient />
    </Suspense>
  );
}
