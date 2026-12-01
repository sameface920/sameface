"use client";

import { useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";

export default function ResetPasswordClient() {
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const oobCode = searchParams.get("oobCode");
    const query = searchParams.toString();

    if (oobCode) {
      router.replace(`/auth/action?${query}`);
    } else {
      router.replace("/forgot-password");
    }
  }, [searchParams, router]);

  return (
    <div className="min-h-screen bg-[#080612] text-white flex flex-col items-center justify-center">
      <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#6C4DFF] to-[#FF5C93] flex items-center justify-center p-2 mb-4 animate-pulse shadow-[0_0_30px_rgba(108,77,255,0.6)]">
        <img src="/sameface-logo.svg" alt="Sameface AI" className="w-full h-full object-contain" />
      </div>
      <div className="text-white/40 text-xs font-mono">
        Routing to secure password reset...
      </div>
    </div>
  );
}
