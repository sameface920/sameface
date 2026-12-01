import React from "react";
import SfThemeScope from "@/components/sf/SfThemeScope";
import { ErrorState } from "@/components/sf-ui/states";

export default function NewHomePageNotFound() {
  return (
    <SfThemeScope>
      <div style={{ maxWidth: 800, marginInline: "auto", paddingInline: 24, paddingBlock: 64 }}>
        <ErrorState
          state="not-found"
          title="Page Not Found"
          description="The character, episode, or page you were looking for does not exist or has been moved."
          primaryAction={{
            label: "Back to Home",
            href: "/newhomepage",
          }}
        />
      </div>
    </SfThemeScope>
  );
}
