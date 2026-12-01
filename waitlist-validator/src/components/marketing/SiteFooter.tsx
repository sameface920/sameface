"use client";

import { useState } from "react";
import Link from "next/link";
import { SAMEFACE_BRAND } from "@/config/sameface";

const FOOTER_LINKS = {
  Product: [
    { href: "/how-it-works", label: "How it works" },
    { href: "/examples", label: "Cartoon Examples" },
    { href: "/pricing", label: "Pricing & Credits" },
    { href: "/#faq", label: "FAQ" },
    { href: "/newhomepage", label: "Product Studio" },
  ],
  Company: [
    { href: "/about", label: "About Sameface" },
    { href: "/contact", label: "Contact & Support" },
    { href: "/waitlist", label: "Waitlist Portal" },
    { href: "/admin", label: "Admin Console" },
  ],
  Legal: [
    { href: "/terms", label: "Terms of Service" },
    { href: "/privacy", label: "Privacy Policy" },
    { href: "/acceptable-use", label: "Acceptable Use" },
    { href: "/refund-policy", label: "Refund Policy" },
    { href: "/cookies", label: "Cookie Notice" },
    { href: "/legal", label: "Legal Center" },
  ],
};

const SOCIAL_LINKS = [
  { href: SAMEFACE_BRAND.socials.twitter, label: "𝕏", aria: "Twitter / X" },
  { href: SAMEFACE_BRAND.socials.youtube, label: "▶", aria: "YouTube" },
  { href: SAMEFACE_BRAND.socials.discord, label: "💬", aria: "Discord" },
  { href: SAMEFACE_BRAND.socials.github, label: "⌥", aria: "GitHub" },
];

interface SiteFooterProps {
  forceLiveMode?: boolean;
}

export default function SiteFooter({ forceLiveMode = false }: SiteFooterProps) {
  const [cookieModalOpen, setCookieModalOpen] = useState(false);
  const [cookiesAllowed, setCookiesAllowed] = useState(true);

  const footerLinkGroups = {
    ...FOOTER_LINKS,
    Company: FOOTER_LINKS.Company.map((item) => {
      if (item.href === "/waitlist" && forceLiveMode) {
        return { href: "/login", label: "Sign In / Free Access" };
      }
      return item;
    }),
  };

  return (
    <>
      <footer className="relative border-t border-white/8 bg-[#050310] py-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute bottom-0 left-1/4 w-[400px] h-[200px] rounded-full bg-[#6C4DFF] opacity-[0.06] blur-[80px]" />
          <div className="absolute bottom-0 right-1/4 w-[300px] h-[200px] rounded-full bg-[#FF5C93] opacity-[0.04] blur-[80px]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-white/8">

            {/* Brand column */}
            <div className="lg:col-span-2">
              <Link href="/newhomepage" className="flex items-center gap-3 group mb-5">
                <div className="w-11 h-11 rounded-2xl bg-[#6C4DFF] flex items-center justify-center shadow-[0_0_20px_rgba(108,77,255,0.4)] group-hover:shadow-[0_0_28px_rgba(108,77,255,0.6)] transition-all">
                  <img
                    src={SAMEFACE_BRAND.logo}
                    alt={SAMEFACE_BRAND.name}
                    className="w-full h-full object-contain p-1.5"
                  />
                </div>
                <div className="flex flex-col">
                  <span className="font-heading font-bold text-2xl text-white leading-none group-hover:text-[#a78bff] transition-colors">
                    {SAMEFACE_BRAND.name}
                  </span>
                  <span className="text-[9px] font-bold font-heading text-[#FFC83D]/70 tracking-widest uppercase">
                    AI Cartoon Studio
                  </span>
                </div>
              </Link>

              <p className="text-xs sm:text-sm font-body text-white/35 max-w-xs leading-relaxed mb-6">
                Design your cartoon character once. Our AI locks their face, voice, and style across every scene, episode, and series — worldwide.
              </p>

              {/* Social links */}
              <div className="flex items-center gap-2.5">
                {SOCIAL_LINKS.map((s) => (
                  <a
                    key={s.aria}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-xl border border-white/10 bg-white/[0.04] flex items-center justify-center text-sm text-white/40 hover:text-white hover:bg-[#6C4DFF]/20 hover:border-[#6C4DFF]/40 transition-all"
                    aria-label={s.aria}
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            </div>

            {/* Link columns */}
            {Object.entries(footerLinkGroups).map(([category, links]) => (
              <div key={category}>
                <h4 className="font-heading font-black text-xs text-white/50 uppercase tracking-widest mb-5">
                  {category}
                </h4>
                <ul className="space-y-3">
                  {links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-xs sm:text-sm font-body text-white/35 hover:text-white transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                  {category === "Legal" && (
                    <li>
                      <button
                        type="button"
                        onClick={() => setCookieModalOpen(true)}
                        className="text-xs sm:text-sm font-body text-white/35 hover:text-white transition-colors text-left cursor-pointer"
                      >
                        Cookie Settings
                      </button>
                    </li>
                  )}
                </ul>
              </div>
            ))}
          </div>

          {/* Trust and legal row */}
          <div className="py-6 border-b border-white/8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-body text-white/40">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 sm:gap-6">
              <span className="text-white/60 font-heading font-bold text-[11px] uppercase tracking-wider">
                Trust & Compliance:
              </span>
              <span>🔒 Workspace Character Isolation</span>
              <span>⚡ Automatic Failed Render Refunds</span>
              <span>💳 Stripe Handled Payments</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
              <a
                href="mailto:support@sameface.in"
                className="hover:text-white transition-colors"
              >
                Contact: support@sameface.in
              </a>
              <span>•</span>
              <a
                href="mailto:grievance@sameface.in"
                className="hover:text-white transition-colors"
              >
                Grievance: grievance@sameface.in
              </a>
              <span>•</span>
              <button
                type="button"
                onClick={() => setCookieModalOpen(true)}
                className="hover:text-white underline cursor-pointer transition-colors"
              >
                Cookie settings
              </button>
            </div>
          </div>

          {/* Bottom row */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-body text-white/25">
            <div>
              © 2026 {SAMEFACE_BRAND.legalName}. All rights reserved worldwide.
            </div>
            <div className="flex items-center gap-4">
              <span>English First · 120+ Languages Coming</span>
              <span>•</span>
              <button
                type="button"
                onClick={() => setCookieModalOpen(true)}
                className="underline hover:text-white/60 transition-colors cursor-pointer"
              >
                Manage Cookies
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Cookie Modal */}
      {cookieModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md glass-dark rounded-3xl border border-white/15 p-6 shadow-[0_40px_100px_rgba(0,0,0,0.8)] animate-fade-in">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-xl font-black font-heading text-white">
                🍪 Cookie Preferences
              </h3>
              <button
                type="button"
                onClick={() => setCookieModalOpen(false)}
                className="w-8 h-8 rounded-full border border-white/15 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/8 transition-all cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs sm:text-sm font-body text-white/50 mb-6 leading-relaxed">
              We use strictly essential cookies for secure authentication and session management. We do not sell your personal data.
            </p>

            <div className="space-y-3 mb-6">
              <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/8 flex items-center justify-between">
                <div>
                  <span className="font-bold text-white text-sm block">Essential Cookies</span>
                  <span className="text-[10px] text-white/30">Required for logins & app security</span>
                </div>
                <span className="text-xs font-bold text-emerald-400">Always Active</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/8 flex items-center justify-between">
                <div>
                  <span className="font-bold text-white text-sm block">Analytics & Performance</span>
                  <span className="text-[10px] text-white/30">Helps us optimize render speed</span>
                </div>
                <input
                  type="checkbox"
                  checked={cookiesAllowed}
                  onChange={(e) => setCookiesAllowed(e.target.checked)}
                  className="w-4 h-4 rounded cursor-pointer accent-[#6C4DFF]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={() => setCookieModalOpen(false)}
                className="btn-enterprise px-6 py-2.5 rounded-xl bg-[#6C4DFF] text-white font-heading font-bold text-sm shadow-[0_0_20px_rgba(108,77,255,0.4)] cursor-pointer"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
