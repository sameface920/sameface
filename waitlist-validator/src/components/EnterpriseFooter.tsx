"use client";

import Link from "next/link";
import { SITE } from "@/config/site";

interface Props {
  brandName: string;
  tagline: string;
  accentColor: string;
  isIndic?: boolean;
}

export default function EnterpriseFooter({
  brandName,
  tagline,
  accentColor,
  isIndic,
}: Props) {
  const f = SITE.footerNav;

  return (
    <footer className="bg-gray-950 text-gray-400 border-t border-white/10 pt-16 pb-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Decorative ambient background */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-64 bg-gradient-to-t from-orange-500/5 to-transparent blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Top Enterprise Value & Trust Grid */}
        <div className="pb-12 mb-12 border-b border-white/10 grid grid-cols-1 md:grid-cols-4 gap-6 text-xs text-gray-400">
          <div className="flex items-center gap-3 p-4 rounded-2xl bg-gray-900/60 border border-white/5">
            <span className="text-2xl">🛡️</span>
            <div>
              <div className="text-white font-bold">100% IP Ownership</div>
              <div className="text-[11px] text-gray-400">Full commercial monetization rights</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-4 rounded-2xl bg-gray-900/60 border border-white/5">
            <span className="text-2xl">⚡</span>
            <div>
              <div className="text-white font-bold">Official Social APIs</div>
              <div className="text-[11px] text-gray-400">Google, Meta, and TikTok verified</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-4 rounded-2xl bg-gray-900/60 border border-white/5">
            <span className="text-2xl">🔒</span>
            <div>
              <div className="text-white font-bold">Encrypted Data Protection</div>
              <div className="text-[11px] text-gray-400">TLS 1.3 in transit & AES-256 at rest</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-4 rounded-2xl bg-gray-900/60 border border-white/5">
            <span className="text-2xl">🟢</span>
            <div>
              <div className="text-white font-bold">System Status: Operational</div>
              <div className="text-[11px] text-emerald-400">99.98% Rendering SLA</div>
            </div>
          </div>
        </div>

        {/* Main Footer Links Columns */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 pb-12 mb-12 border-b border-white/10 text-sm">
          {/* Brand Col */}
          <div className="col-span-2">
            <Link href="/" className="flex items-center gap-3 mb-4">
              <div className="relative w-9 h-9 rounded-xl overflow-hidden shadow-lg flex items-center justify-center bg-[#070b17] border border-white/15">
                <img
                  src="/sameface-logo.svg"
                  alt={brandName}
                  className="w-full h-full object-contain p-0.5"
                />
              </div>
              <span className="text-xl font-extrabold text-white tracking-tight">
                {brandName}
              </span>
            </Link>
            <p className="text-gray-400 text-xs sm:text-sm leading-relaxed max-w-sm mb-6">
              {tagline}
            </p>

            {/* Social Media Link Icons */}
            <div className="flex items-center gap-3 text-gray-400">
              {/* YouTube */}
              <a
                href="https://youtube.com/@samefaceai"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-xl bg-gray-900 border border-white/10 flex items-center justify-center hover:text-red-500 hover:border-red-500/40 transition-colors"
                aria-label="YouTube"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.498-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                </svg>
              </a>

              {/* Instagram */}
              <a
                href="https://www.instagram.com/sameface.in"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-xl bg-gray-900 border border-white/10 flex items-center justify-center hover:text-pink-500 hover:border-pink-500/40 transition-colors"
                aria-label="Instagram"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </a>

              {/* X / Twitter */}
              <a
                href="https://x.com/samefaceai"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-xl bg-gray-900 border border-white/10 flex items-center justify-center hover:text-white hover:border-white/40 transition-colors"
                aria-label="X (Twitter)"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </a>

              {/* Facebook */}
              <a
                href="https://www.facebook.com/share/1J2ydFUX6d/"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-xl bg-gray-900 border border-white/10 flex items-center justify-center hover:text-blue-500 hover:border-blue-500/40 transition-colors"
                aria-label="Facebook"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </a>
            </div>

            {/* Direct Connect & Idea Hotline */}
            <div className="mt-6 p-4 rounded-2xl bg-zinc-950 border border-white/10 max-w-sm">
              <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5 mb-2">
                <span>💡</span> Have any idea or feedback? Contact us:
              </div>
              <div className="space-y-1.5 text-xs text-zinc-300">
                <div className="flex items-center gap-2">
                  <span className="text-zinc-500 font-mono text-[11px]">Developer & Idea:</span>
                  <a href="mailto:karndeo@sameface.in" className="text-white hover:text-amber-300 font-bold underline transition-colors">
                    karndeo@sameface.in
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-zinc-500 font-mono text-[11px]">Developer:</span>
                  <a href="mailto:work@sameface.in" className="text-white hover:text-amber-300 font-bold underline transition-colors">
                    Priyanshu Anand
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-zinc-500 font-mono text-[11px]">Inquiries:</span>
                  <a href="mailto:work@sameface.in" className="text-white hover:text-amber-300 font-bold underline transition-colors">
                    work@sameface.in
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-zinc-500 font-mono text-[11px]">Phone/WA:</span>
                  <a href="tel:9901337379" className="text-emerald-400 hover:text-emerald-300 font-bold font-mono transition-colors">
                    +91 9901337379
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Product Col */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Product Suite
            </h4>
            <ul className="space-y-2.5 text-xs text-gray-400">
              {f.product.map((item, i) => (
                <li key={i}>
                  {item.href.startsWith("/") ? (
                    <Link href={item.href} className="hover:text-white transition-colors">
                      {item.label}
                    </Link>
                  ) : (
                    <a href={item.href} className="hover:text-white transition-colors">
                      {item.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Resources & Guides Col (SEO Hub) */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Resources & Guides
            </h4>
            <ul className="space-y-2.5 text-xs text-gray-400">
              {f.resources.map((item, i) => (
                <li key={i}>
                  {item.href.startsWith("/") ? (
                    <Link href={item.href} className="hover:text-white transition-colors">
                      {item.label}
                    </Link>
                  ) : (
                    <a href={item.href} className="hover:text-white transition-colors">
                      {item.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Solutions Col */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Solutions
            </h4>
            <ul className="space-y-2.5 text-xs text-gray-400">
              {f.solutions.map((item, i) => (
                <li key={i}>
                  {item.href.startsWith("/") ? (
                    <Link href={item.href} className="hover:text-white transition-colors">
                      {item.label}
                    </Link>
                  ) : (
                    <a href={item.href} className="hover:text-white transition-colors">
                      {item.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Legal / Compliance Col */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Compliance
            </h4>
            <ul className="space-y-2.5 text-xs text-gray-400">
              {f.legal.map((item, i) => (
                <li key={i}>
                  {item.href.startsWith("/") ? (
                    <Link href={item.href} className="hover:text-white transition-colors">
                      {item.label}
                    </Link>
                  ) : (
                    <a href={item.href} className="hover:text-white transition-colors">
                      {item.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Disclaimer */}
        <div className="flex flex-col items-center gap-4 text-xs text-gray-500">
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5">
            <Link href="/about" className="hover:text-gray-300 transition-colors">About</Link>
            <span>•</span>
            <Link href="/blog" className="hover:text-gray-300 transition-colors">Blog</Link>
            <span>•</span>
            <Link href="/terms" className="hover:text-gray-300 transition-colors">Terms</Link>
            <span>•</span>
            <Link href="/privacy" className="hover:text-gray-300 transition-colors">Privacy</Link>
            <span>•</span>
            <Link href="/acceptable-use" className="hover:text-gray-300 transition-colors">Acceptable Use</Link>
            <span>•</span>
            <Link href="/refund-policy" className="hover:text-gray-300 transition-colors">Refund Policy</Link>
            <span>•</span>
            <Link href="/cookies" className="hover:text-gray-300 transition-colors">Cookies</Link>
            <span>•</span>
            <Link href="/legal" className="hover:text-gray-300 transition-colors">Legal Center</Link>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center">
            <p>© 2026 {brandName.includes("AI") ? `${brandName} Studio` : `${brandName} AI Studio`}. All rights reserved.</p>
            <span className="hidden sm:inline">•</span>
            <span>{isIndic ? "🇮🇳 Made for Bharat Creators" : "🌍 Global Creator Studio"}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
