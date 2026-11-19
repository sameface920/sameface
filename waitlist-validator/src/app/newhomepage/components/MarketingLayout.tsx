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
  const footerNavItems = getFooterNavItems(waitlistMode);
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

function getLaunchConfig() {
  return {
    mode: process.env.NEXT_PUBLIC_LAUNCH_MODE === "live" ? "live" : "waitlist",
    waitlistUrl: process.env.NEXT_PUBLIC_WAITLIST_URL || "https://sameface.in/waitlist",
    appUrl: process.env.NEXT_PUBLIC_APP_URL || "https://sameface.in/app",
    signupUrl: process.env.NEXT_PUBLIC_SIGNUP_URL || "https://sameface.in/signup",
    loginUrl: process.env.NEXT_PUBLIC_LOGIN_URL || "https://sameface.in/login",
    announcement: {
      enabled: process.env.NEXT_PUBLIC_ANNOUNCEMENT_ENABLED === "true",
      messageKey: "announcement.default",
      href: process.env.NEXT_PUBLIC_ANNOUNCEMENT_HREF,
    },
    flags: {
      showInceptionBadge: process.env.NEXT_PUBLIC_SHOW_INCEPTION_BADGE === "true",
      showLanguageSelector: false,
      showThemeToggle: true,
    },
  };
}

function getMarketingNavItems(waitlistMode: boolean) {
  const routes = {
    howItWorks: "/newhomepage/how-it-works",
    examples: "/newhomepage/examples",
    pricing: "/newhomepage/pricing",
    faq: "/newhomepage/faq",
    contact: "/newhomepage/contact",
  };

  return [
    { labelKey: "nav.howItWorks", href: routes.howItWorks },
    { labelKey: "nav.examples", href: routes.examples, hiddenInWaitlist: true },
    { labelKey: "nav.pricing", href: routes.pricing, hiddenInWaitlist: true },
    { labelKey: "nav.faq", href: routes.faq, hiddenInWaitlist: true },
    { labelKey: "nav.contact", href: routes.contact, hiddenInWaitlist: true },
  ].filter((item) => !item.hiddenInWaitlist || !waitlistMode);
}

function getFooterNavItems(waitlistMode: boolean) {
  return [
    {
      section: "footer.product",
      items: [
        { labelKey: "footer.howItWorks", href: "/newhomepage/how-it-works" },
        { labelKey: "footer.examples", href: "/newhomepage/examples", hiddenInWaitlist: true },
        { labelKey: "footer.pricing", href: "/newhomepage/pricing", hiddenInWaitlist: true },
        { labelKey: "footer.faq", href: "/newhomepage/faq", hiddenInWaitlist: true },
      ].filter((item) => !item.hiddenInWaitlist || true),
    },
    {
      section: "footer.company",
      items: [
        { labelKey: "footer.contact", href: "/newhomepage/contact" },
        { labelKey: "footer.about", href: "/about", hiddenInWaitlist: true },
        { labelKey: "footer.careers", href: "/careers", hiddenInWaitlist: true },
        { labelKey: "footer.blog", href: "/blog", hiddenInWaitlist: true },
      ].filter((item) => !item.hiddenInWaitlist || true),
    },
    {
      section: "footer.legal",
      items: [
        { labelKey: "footer.terms", href: "/terms" },
        { labelKey: "footer.privacy", href: "/privacy" },
        { labelKey: "footer.acceptableUse", href: "/acceptable-use" },
        { labelKey: "footer.refundPolicy", href: "/refund-policy" },
        { labelKey: "footer.cookies", href: "/cookies" },
      ],
    },
  ];
}

function getCtaConfig(waitlistMode: boolean) {
  const config = {
    mode: process.env.NEXT_PUBLIC_LAUNCH_MODE === "live" ? "live" : "waitlist",
  };

  return {
    header: {
      waitlist: { labelKey: "cta.waitlist.join", href: process.env.NEXT_PUBLIC_WAITLIST_URL || "https://sameface.in/waitlist", variant: "primary" as const },
      live: { labelKey: "cta.live.getStarted", href: process.env.NEXT_PUBLIC_SIGNUP_URL || "https://sameface.in/signup", variant: "primary" as const },
    },
    footer: {
      waitlist: { labelKey: "cta.waitlist.join", href: process.env.NEXT_PUBLIC_WAITLIST_URL || "https://sameface.in/waitlist", variant: "secondary" as const },
      live: { labelKey: "cta.live.getStarted", href: process.env.NEXT_PUBLIC_SIGNUP_URL || "https://sameface.in/signup", variant: "primary" as const },
    },
    hero: {
      waitlist: { labelKey: "cta.hero.joinWaitlist", href: process.env.NEXT_PUBLIC_WAITLIST_URL || "https://sameface.in/waitlist", variant: "primary" as const },
      live: { labelKey: "cta.hero.getStarted", href: process.env.NEXT_PUBLIC_SIGNUP_URL || "https://sameface.in/signup", variant: "primary" as const },
    },
    inline: {
      waitlist: { labelKey: "cta.inline.joinWaitlist", href: process.env.NEXT_PUBLIC_WAITLIST_URL || "https://sameface.in/waitlist", variant: "outline" as const },
      live: { labelKey: "cta.inline.getStarted", href: process.env.NEXT_PUBLIC_SIGNUP_URL || "https://sameface.in/signup", variant: "primary" as const },
    },
  };
}