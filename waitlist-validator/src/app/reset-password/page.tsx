import { Suspense } from "react";
import type { Metadata } from "next";
import ResetPasswordClient from "./ResetPasswordClient";

export const metadata: Metadata = {
  title: "Reset Password — Sameface AI",
  description: "Reset your Sameface AI creator account password.",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#080612] text-white flex flex-col items-center justify-center">
          <div className="text-white/40 text-xs font-mono">Loading...</div>
        </div>
      }
    >
      <ResetPasswordClient />
    </Suspense>
  );
}
