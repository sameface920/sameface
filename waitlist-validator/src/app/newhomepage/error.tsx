"use client";

import React, { useEffect } from "react";
import SfThemeScope from "@/components/sf/SfThemeScope";
import { ErrorState } from "@/components/sf-ui/states";

export default function NewHomePageError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log client error to monitoring without exposing internal stack traces in UI
    console.error("Uncaught error in /newhomepage route:", error);
  }, [error]);

  return (
    <SfThemeScope>
      <div style={{ maxWidth: 800, marginInline: "auto", paddingInline: 24, paddingBlock: 64 }}>
        <ErrorState
          state="error-initial"
          error={error}
          referenceCode={error.digest}
          onRetry={reset}
          primaryAction={{
            label: "Try Again",
            onClick: reset,
          }}
          secondaryAction={{
            label: "Go to Home",
            href: "/newhomepage",
          }}
        />
      </div>
    </SfThemeScope>
  );
}
