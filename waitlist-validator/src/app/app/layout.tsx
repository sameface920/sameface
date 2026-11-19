import React from "react";

// Force dynamic per-request rendering for authenticated /app routes so nonces are injected
export const dynamic = "force-dynamic";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
