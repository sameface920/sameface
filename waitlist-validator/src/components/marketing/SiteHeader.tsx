"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { SAMEFACE_BRAND, IS_WAITLIST_MODE } from "@/config/sameface";
import { useAuth } from "@/context/AuthContext";

interface SiteHeaderProps {
  forceLiveMode?: boolean;
}

export default function SiteHeader({ forceLiveMode = false }: SiteHeaderProps) {
  const { user, profile, loading, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      // Default to dark for the enterprise page
      document.documentElement.classList.add("dark");
      setIsDark(true);
    }
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (langRef.current && !langRef.current.contains(target)) {
        setLangDropdownOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleTheme = () => {
    if (isDark) {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("sameface_theme", "light");
      setIsDark(false);
    } else {
      document.documentElement.classList.add("dark");
      localStorage.setItem("sameface_theme", "dark");
      setIsDark(true);
    }
  };

  const isLive = forceLiveMode || !IS_WAITLIST_MODE;
  const ctaLink = isLive ? "/signup" : "/waitlist";
  const ctaText = isLive ? "Get Free Generations" : "Join waitlist";

  const navLinks = [
    { href: "/newhomepage#studio", label: "Studio" },
    { href: "/newhomepage#character-lock", label: "Character Lock™" },
    { href: "/newhomepage#styles", label: "Styles" },
    { href: "/newhomepage#how-it-works", label: "How It Works" },
    { href: "/newhomepage#pricing", label: "Pricing" },
    { href: "/newhomepage#faq", label: "FAQ" },
  ];

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? "glass-dark shadow-[0_1px_0_rgba(255,255,255,0.06)] py-2"
          : "bg-transparent py-3"
      }`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 lg:px-8">

        {/* Logo & Brand */}
        <Link href="/newhomepage" className="flex items-center gap-3 group flex-shrink-0">
          <div className="relative w-10 h-10 rounded-2xl overflow-hidden flex items-center justify-center bg-[#6C4DFF] shadow-[0_0_20px_rgba(108,77,255,0.5)] group-hover:shadow-[0_0_28px_rgba(108,77,255,0.7)] transition-all">
            <img
              src={SAMEFACE_BRAND.logo}
              alt={SAMEFACE_BRAND.name}
              className="w-full h-full object-contain p-1.5"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-heading font-bold text-xl tracking-tight text-white leading-none group-hover:text-[#a78bff] transition-colors">
              {SAMEFACE_BRAND.name}
            </span>
            <span className="text-[9px] font-bold font-heading text-[#FFC83D]/80 tracking-widest uppercase">
              Cartoon Studio
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold font-heading text-white/65 hover:text-white hover:bg-white/5 transition-all"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right cluster */}
        <div className="flex items-center gap-2">

          {/* Language selector */}
          <div className="relative hidden lg:block" ref={langRef}>
            <button
              onClick={() => setLangDropdownOpen(!langDropdownOpen)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold font-heading text-white/50 hover:text-white/80 hover:bg-white/5 transition-all cursor-pointer"
              title="Select language"
            >
              <span>🇺🇸</span>
              <span>EN</span>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            {langDropdownOpen && (
              <div className="absolute right-0 mt-2 w-52 glass-dark rounded-2xl border border-white/10 p-2 shadow-xl z-50">
                <div className="px-3 py-2 rounded-lg bg-[#6C4DFF]/20 border border-[#6C4DFF]/30 text-white font-bold text-xs flex items-center justify-between">
                  <span>🇺🇸 English (Default)</span>
                  <span className="text-[#6C4DFF] text-sm">✓</span>
                </div>
                <div className="px-3 py-2 text-[10px] text-white/30 font-sans border-t border-white/5 mt-1">
                  120+ languages supported worldwide.
                </div>
              </div>
            )}
          </div>

          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-sm text-white/50 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
            aria-label="Toggle dark mode"
          >
            {isDark ? "☀️" : "🌙"}
          </button>

          {/* Auth State & Primary Actions */}
          {loading ? (
            <div className="h-9 w-28 rounded-xl bg-white/5 animate-pulse" />
          ) : user ? (
            <div className="flex items-center gap-2">
              {/* Credits Pill */}
              <Link
                href="/dashboard"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#6C4DFF]/15 border border-[#6C4DFF]/30 text-[#c4b5fd] hover:text-white hover:bg-[#6C4DFF]/25 transition-all text-xs font-bold font-heading"
                title="Your credits balance"
              >
                <span>⚡</span>
                <span className="tabular-nums">{(profile?.credits ?? 1000).toLocaleString()} Credits</span>
              </Link>

              {/* User Dropdown */}
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 p-1.5 pr-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all cursor-pointer"
                  aria-label="User profile menu"
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || "User"}
                      className="w-7 h-7 rounded-lg object-cover ring-1 ring-white/20"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#6C4DFF] to-[#FF5C93] flex items-center justify-center text-white text-xs font-bold uppercase shadow-sm">
                      {(user.displayName || user.email || "C")[0]}
                    </div>
                  )}
                  <span className="hidden md:inline-block text-xs font-bold font-heading text-white max-w-[100px] truncate">
                    {user.displayName || user.email?.split("@")[0] || "Account"}
                  </span>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-white/60">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 glass-dark rounded-2xl border border-white/10 p-2 shadow-2xl z-50">
                    <div className="px-3 py-2.5 border-b border-white/8">
                      <div className="text-xs font-bold font-heading text-white truncate">
                        {user.displayName || "Creator"}
                      </div>
                      <div className="text-[11px] text-white/50 truncate font-mono">
                        {user.email}
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[10px] px-2 py-1 rounded-lg bg-[#6C4DFF]/15 border border-[#6C4DFF]/30 text-[#c4b5fd]">
                        <span>Credits</span>
                        <span className="font-bold font-mono">⚡ {(profile?.credits ?? 1000).toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="py-1">
                      <Link
                        href="/dashboard"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold font-heading text-white/80 hover:text-white hover:bg-white/5 transition-all"
                      >
                        <span>⊞</span>
                        <span>Studio Dashboard</span>
                      </Link>
                      <button
                        onClick={async () => {
                          setUserMenuOpen(false);
                          await logout();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold font-heading text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all cursor-pointer text-left"
                      >
                        <span>🚪</span>
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : isLive ? (
            <>
              <Link
                href="/login"
                className="hidden sm:inline-flex items-center px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold font-heading text-white/80 hover:text-white hover:bg-white/10 border border-white/10 transition-all cursor-pointer"
              >
                Sign In
              </Link>
              <Link
                href="/signup"
                className="btn-enterprise inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#6C4DFF] via-[#7d5dfc] to-[#FF5C93] hover:brightness-110 text-white font-heading font-bold text-xs sm:text-sm shadow-[0_0_20px_rgba(108,77,255,0.4)] transition-all"
              >
                <span>Get Free Generations ⚡</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Link>
            </>
          ) : (
            <Link
              href={ctaLink}
              className="btn-enterprise inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#6C4DFF] hover:bg-[#7c5fff] text-white font-heading font-bold text-sm shadow-[0_0_20px_rgba(108,77,255,0.4)] hover:shadow-[0_0_28px_rgba(108,77,255,0.6)] transition-all"
            >
              {ctaText}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          )}

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden w-9 h-9 rounded-xl flex items-center justify-center text-white/70 hover:bg-white/5 transition-all cursor-pointer"
            aria-label="Toggle menu"
          >
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              {mobileMenuOpen ? (
                <path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
              ) : (
                <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" strokeLinejoin="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden glass-dark border-t border-white/8 px-6 py-5 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-4 py-3 rounded-xl text-base font-bold font-heading text-white/70 hover:text-white hover:bg-white/5 transition-all"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-white/8 flex flex-col gap-2">
            {user ? (
              <>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10 mb-1">
                  <div className="text-white text-xs font-bold font-heading truncate">
                    {user.displayName || "Creator Account"}
                  </div>
                  <div className="text-white/50 text-[11px] font-mono truncate">
                    {user.email}
                  </div>
                  <div className="text-[#a78bff] text-xs font-bold font-heading mt-1">
                    ⚡ {(profile?.credits ?? 1000).toLocaleString()} Credits
                  </div>
                </div>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-enterprise w-full text-center px-5 py-3 rounded-xl bg-[#6C4DFF] text-white text-sm font-bold font-heading"
                >
                  Go to Dashboard ⊞
                </Link>
                <button
                  onClick={async () => {
                    setMobileMenuOpen(false);
                    await logout();
                  }}
                  className="w-full text-center px-5 py-2.5 rounded-xl border border-red-500/20 text-red-400 hover:bg-red-500/10 text-sm font-bold font-heading cursor-pointer"
                >
                  Sign Out
                </button>
              </>
            ) : isLive ? (
              <>
                <Link
                  href="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-enterprise w-full text-center px-5 py-3 rounded-xl bg-gradient-to-r from-[#6C4DFF] to-[#FF5C93] text-white text-sm font-bold font-heading shadow-[0_0_16px_rgba(108,77,255,0.4)]"
                >
                  Get Free Generations ⚡
                </Link>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center px-5 py-2.5 rounded-xl border border-white/15 text-white/85 hover:text-white text-sm font-bold font-heading bg-white/[0.04]"
                >
                  Sign In
                </Link>
              </>
            ) : (
              <Link
                href={ctaLink}
                onClick={() => setMobileMenuOpen(false)}
                className="btn-enterprise w-full text-center px-5 py-3 rounded-xl bg-[#6C4DFF] text-white text-sm font-bold font-heading shadow-[0_0_16px_rgba(108,77,255,0.4)]"
              >
                {ctaText}
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
