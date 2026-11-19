import React from "react";
import SfThemeScope from "@/components/sf/SfThemeScope";
import { SkeletonPage } from "@/components/sf-ui/states";

export default function NewHomePageLoading() {
  return (
    <SfThemeScope>
      <div style={{ maxWidth: 1280, marginInline: "auto", paddingInline: 24, paddingBlock: 32 }}>
        <SkeletonPage loadingLabel="Loading Sameface experience..." />
      </div>
    </SfThemeScope>
  );
}
