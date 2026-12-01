"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import SecuritySettings from "@/components/dashboard/SecuritySettings";
import LegalSettingsSection from "@/components/dashboard/LegalSettingsSection";

const quickActions = [
  { label: "Create New Video", desc: "Generate a cartoon episode", icon: "🎬", href: "#", badge: "Coming Soon", color: "from-blue-600 to-indigo-600" },
  { label: "Design Character", desc: "Build your cartoon mascot", icon: "🎭", href: "#", badge: "Coming Soon", color: "from-purple-600 to-pink-600" },
  { label: "Browse Templates", desc: "Start from a template", icon: "📋", href: "#", badge: "Coming Soon", color: "from-amber-600 to-orange-600" },
  { label: "Invite Friends", desc: "Get 500 bonus credits", icon: "🎁", href: "#", badge: "Earn Credits", color: "from-emerald-600 to-teal-600" },
];

const navItems = [
  { id: "overview", label: "Dashboard", icon: "⊞" },
  { id: "videos", label: "My Videos", icon: "🎬" },
  { id: "characters", label: "Characters", icon: "🎭" },
  { id: "languages", label: "Languages", icon: "🌐" },
  { id: "analytics", label: "Analytics", icon: "📊" },
  { id: "security", label: "Security & Re-Auth", icon: "🛡️" },
  { id: "legal", label: "Legal & Privacy", icon: "⚖️" },
];

export default function DashboardPage() {
  const router = useRouter();
  const { user, profile, loading, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<"overview" | "security" | "legal">("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  // Protected route: Redirect unauthenticated visitors to login
  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center text-white">
        <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#6C4DFF] to-[#FF5C93] flex items-center justify-center p-2 mb-4 animate-pulse shadow-[0_0_30px_rgba(108,77,255,0.6)]">
          <img src="/sameface-logo.svg" alt="Sameface AI" className="w-full h-full object-contain" />
        </div>
        <div className="flex items-center gap-2 text-zinc-400 text-xs font-mono">
          <span className="w-2 h-2 rounded-full bg-[#6C4DFF] animate-ping" />
          <span>Authenticating Creator Session...</span>
        </div>
      </div>
    );
  }

  // Not authenticated fallback while redirecting
  if (!user) {
    return null;
  }

  const displayName = user.displayName || profile?.displayName || (user.email ? user.email.split("@")[0] : "Creator");
  const credits = (profile?.credits ?? 1000).toLocaleString();

  const stats = [
    { label: "Videos Created", value: "0", icon: "🎬", color: "from-blue-500/20 to-blue-600/10", border: "border-blue-500/20" },
    { label: "Credits Available", value: credits, icon: "⚡", color: "from-amber-500/20 to-amber-600/10", border: "border-amber-500/20" },
    { label: "Characters Saved", value: "0", icon: "🎭", color: "from-purple-500/20 to-purple-600/10", border: "border-purple-500/20" },
    { label: "Episodes Published", value: "0", icon: "🚀", color: "from-emerald-500/20 to-emerald-600/10", border: "border-emerald-500/20" },
  ];

  return (
    <div className="min-h-screen bg-black text-zinc-100 flex">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-zinc-950 border-r border-white/5 flex flex-col transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 lg:static lg:z-auto`}>
        <div className="flex items-center gap-3 px-6 py-5 border-b border-white/5">
          <Link href="/newhomepage" className="flex items-center gap-3">
            <div className="relative w-9 h-9 rounded-xl overflow-hidden shadow-lg shadow-blue-500/25 flex items-center justify-center bg-black/40 border border-white/10 flex-shrink-0">
              <img src="/sameface-logo.svg" alt="Sameface AI" className="w-full h-full object-contain p-0.5" />
            </div>
            <div>
              <div className="text-white font-bold text-base leading-tight">Sameface <span className="text-[#a78bff]">AI</span></div>
              <div className="text-zinc-500 text-[10px] font-mono uppercase tracking-wider">Creator Studio</div>
            </div>
          </Link>
        </div>

        <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive =
              (item.id === "overview" && activeTab === "overview") ||
              (item.id === "security" && activeTab === "security");
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === "overview" || item.id === "security" || item.id === "legal") {
                    setActiveTab(item.id as "overview" | "security" | "legal");
                    setSidebarOpen(false);
                  }
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#6C4DFF]/20 text-[#c4b5fd] border border-[#6C4DFF]/30"
                    : "text-zinc-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <span className="text-base w-5 text-center">{item.icon}</span>
                {item.label}
                {isActive && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#6C4DFF]" />}
              </button>
            );
          })}
        </nav>

        <div className="px-4 pb-5 pt-3 border-t border-white/5 space-y-3">
          {/* User Profile Card */}
          <div className="p-3 rounded-xl bg-white/[0.03] border border-white/8 flex items-center gap-3">
            {user.photoURL ? (
              <img src={user.photoURL} alt={displayName} className="w-9 h-9 rounded-lg object-cover ring-1 ring-white/15" />
            ) : (
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#6C4DFF] to-[#FF5C93] flex items-center justify-center text-white text-xs font-bold uppercase">
                {displayName[0]}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="text-white font-bold text-xs truncate leading-tight">{displayName}</div>
              <div className="text-zinc-500 text-[10px] font-mono truncate">{user.email}</div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-amber-300 text-sm">💎</span>
              <span className="text-amber-300 text-xs font-bold">1,000 Credits Granted</span>
            </div>
            <div className="text-zinc-400 text-[11px] leading-relaxed">Full studio launch scheduled for <span className="text-white font-bold">Nov 16, 2026</span>.</div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <Link href="/newhomepage" className="flex items-center gap-1.5 text-zinc-500 hover:text-white font-mono transition-colors">
              ← Studio Home
            </Link>
            <button
              onClick={() => logout()}
              className="text-red-400/80 hover:text-red-300 font-mono transition-colors cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Sidebar overlay on mobile */}
      {sidebarOpen && <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6 py-4 border-b border-white/5 bg-black/80 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer">
              <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M3 12h18M3 6h18M3 18h18" strokeLinecap="round"/></svg>
            </button>
            <div>
              <h1 className="text-white font-bold text-lg leading-tight">
                {activeTab === "security" ? "Studio Security & Re-Auth" : "Dashboard"}
              </h1>
              <p className="text-zinc-400 text-xs font-mono">
                {activeTab === "security"
                  ? "Step-up re-authentication & sensitive identity protections"
                  : <>Welcome back, <span className="text-[#a78bff] font-bold">{displayName}</span> 👋</>}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono font-bold">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Verified Account
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#6C4DFF]/15 border border-[#6C4DFF]/30 text-[#c4b5fd] text-xs font-mono font-bold">
              <span>⚡</span>
              <span>{credits} Credits</span>
            </div>

            {/* User Avatar & Dropdown */}
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="w-9 h-9 rounded-full bg-gradient-to-br from-[#6C4DFF] to-[#FF5C93] flex items-center justify-center text-white font-black text-sm cursor-pointer hover:scale-105 transition-transform shadow-lg shadow-purple-500/20 overflow-hidden ring-1 ring-white/20"
                aria-label="User menu"
              >
                {user.photoURL ? (
                  <img src={user.photoURL} alt={displayName} className="w-full h-full object-cover" />
                ) : (
                  <span>{displayName[0].toUpperCase()}</span>
                )}
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl glass-dark border border-white/10 p-2 shadow-2xl z-50">
                  <div className="px-3 py-2 border-b border-white/8">
                    <div className="text-xs font-bold text-white truncate">{displayName}</div>
                    <div className="text-[10px] text-zinc-500 font-mono truncate">{user.email}</div>
                  </div>
                  <div className="py-1">
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        setActiveTab("security");
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-amber-300 hover:text-amber-200 hover:bg-amber-500/10 transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <span>🛡️ Security &amp; Re-Auth</span>
                    </button>
                    <Link
                      href="/newhomepage"
                      className="block px-3 py-2 rounded-xl text-xs font-medium text-zinc-300 hover:text-white hover:bg-white/5 transition-colors"
                      onClick={() => setUserDropdownOpen(false)}
                    >
                      Studio Homepage
                    </Link>
                    <button
                      onClick={async () => {
                        setUserDropdownOpen(false);
                        await logout();
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors cursor-pointer"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-8 overflow-auto">
          {activeTab === "legal" ? (
            <LegalSettingsSection />
          ) : activeTab === "security" ? (
            <SecuritySettings />
          ) : (
            <>
              {/* Launch countdown banner */}
              <div className="relative overflow-hidden rounded-2xl border border-[#6C4DFF]/30 bg-gradient-to-r from-[#130d33] via-[#0a071d] to-black p-5 sm:p-6 shadow-2xl">
                <div className="absolute -top-10 right-10 w-40 h-40 bg-[#6C4DFF]/20 blur-3xl rounded-full pointer-events-none" />
                <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
                      <span className="text-emerald-400 text-xs font-mono font-bold uppercase tracking-wider">Creator Account Active · {credits} Free Credits</span>
                    </div>
                    <h2 className="text-white font-black text-lg sm:text-xl">SameFace AI Studio Launch: <span className="bg-gradient-to-r from-[#a78bff] to-[#FF5C93] bg-clip-text text-transparent">November 16, 2026</span></h2>
                    <p className="text-zinc-400 text-sm mt-1">Your early access creator pass is verified. Your identity-consistent character engine will unlock on launch day.</p>
                  </div>
                  <Link href="/newhomepage#character-lock" className="shrink-0 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#6C4DFF] to-[#FF5C93] hover:brightness-110 text-white font-bold text-sm transition-all hover:scale-105 shadow-lg shadow-[#6C4DFF]/30">
                    Explore Character Lock™ →
                  </Link>
                </div>
              </div>

              {/* Stats */}
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-4 font-mono">Your Overview</h2>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {stats.map((s) => (
                    <div key={s.label} className={`relative rounded-2xl border ${s.border} bg-gradient-to-br ${s.color} p-5 overflow-hidden group hover:scale-[1.02] transition-transform cursor-default`}>
                      <div className="text-2xl mb-2">{s.icon}</div>
                      <div className="text-2xl sm:text-3xl font-black text-white tabular-nums">{s.value}</div>
                      <div className="text-zinc-400 text-xs mt-1 font-medium">{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick actions */}
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-4 font-mono">Quick Actions</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {quickActions.map((action) => (
                    <div key={action.label} className="relative group rounded-2xl border border-white/8 bg-zinc-950 hover:border-white/15 transition-all duration-200 p-5 flex items-center gap-4 cursor-pointer hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/40">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center text-2xl shrink-0 shadow-lg group-hover:scale-110 transition-transform`}>
                        {action.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-white font-bold text-sm">{action.label}</span>
                          <span className="px-1.5 py-0.5 rounded-md bg-zinc-800 text-zinc-400 text-[10px] font-mono shrink-0">{action.badge}</span>
                        </div>
                        <p className="text-zinc-500 text-xs">{action.desc}</p>
                      </div>
                      <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" className="text-zinc-700 group-hover:text-zinc-400 transition-colors shrink-0"><path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent activity placeholder */}
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-4 font-mono">Recent Activity</h2>
                <div className="rounded-2xl border border-zinc-900 bg-zinc-950 p-12 text-center">
                  <div className="text-4xl mb-3">🎬</div>
                  <p className="text-white font-bold text-base mb-1">No cartoon videos created yet</p>
                  <p className="text-zinc-500 text-sm max-w-sm mx-auto">Your identity-locked video renders and episodes will appear here once the studio launches on November 16, 2026.</p>
                  <Link href="/newhomepage#character-lock" className="inline-block mt-5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#6C4DFF] to-[#FF5C93] hover:brightness-110 text-white font-bold text-sm transition-all hover:scale-105 shadow-lg shadow-[#6C4DFF]/30">
                    Preview Cartoon Identity Engine →
                  </Link>
                </div>
              </div>
            </>
          )}
        </main>

        <footer className="px-6 py-4 border-t border-white/5 text-center text-zinc-700 text-[11px] font-mono">
          Sameface AI · <Link href="/privacy" className="hover:text-zinc-400 transition-colors">Privacy</Link> · <Link href="/terms" className="hover:text-zinc-400 transition-colors">Terms</Link> · work@sameface.in
        </footer>
      </div>
    </div>
  );
}
