"use client";

import React from "react";
import { SkipLink } from "./SkipLink";
import { AnnouncementBar } from "./AnnouncementBar";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { DevModeBanner } from "./DevModeBanner";
import { getLaunchConfig } from "@/config/launch-client";
import { getMarketingNavItems, getFooterNavItems, getCtaConfig } from "@/config/marketing-routes";

interface MarketingLayoutProps {
  children: React.ReactNode;
}

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  const config = getLaunchConfig();
  const waitlistMode = config.mode === "waitlist";
  const navItems = getMarketingNavItems(waitlistMode);
  const footerNavItems = getFooterNavItems();
  const ctaConfig = getCtaConfig(waitlistMode);
  const cta = ctaConfig.footer[config.mode === "live" ? "live" : "waitlist"];

  return (
    <div className="sf-marketing-layout">
      <SkipLink />
      <AnnouncementBar enabled={config.announcement.enabled} />
      <SiteHeader
        navItems={navItems}
        waitlistMode={waitlistMode}
        showInceptionBadge={config.flags.showInceptionBadge}
      />
      <main id="main" tabIndex={-1} className="sf-marketing-main">
        {children}
      </main>
      <SiteFooter waitlistMode={waitlistMode} />
      <DevModeBanner />
    </div>
  );
}