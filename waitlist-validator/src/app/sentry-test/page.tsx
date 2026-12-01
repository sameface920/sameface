"use client";

import { useState } from "react";
import * as Sentry from "@sentry/nextjs";
import Link from "next/link";
import { notFound } from "next/navigation";

export default function SentryTestPage() {
  if (process.env.NEXT_PUBLIC_APP_ENV === "production") {
    notFound();
  }

  const [lastEventId, setLastEventId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [shouldThrow, setShouldThrow] = useState(false);

  // If user requested uncaught client error, throw during render
  if (shouldThrow) {
    throw new Error("Sentry Test: Uncaught Client Exception triggered from /sentry-test");
  }

  const triggerHandledClientError = () => {
    try {
      throw new Error("Sentry Test: Handled Client Error from /sentry-test page");
    } catch (err) {
      const id = Sentry.captureException(err, {
        tags: { test_type: "handled_client_button" },
      });
      setLastEventId(id);
      setStatusMessage("Handled client error recorded in Sentry!");
    }
  };

  const triggerServerUncaught = async () => {
    setStatusMessage("Triggering uncaught server error...");
    try {
      const res = await fetch("/api/sentry-test?type=uncaught");
      if (!res.ok) {
        setStatusMessage(`Server error returned status ${res.status} (Captured by Sentry)`);
      }
    } catch {
      setStatusMessage("Network request completed with server error (Captured by Sentry)");
    }
  };

  const triggerServerHandled = async () => {
    setStatusMessage("Triggering handled server error...");
    try {
      const res = await fetch("/api/sentry-test?type=handled");
      const data = await res.json();
      if (data.eventId) {
        setLastEventId(data.eventId);
        setStatusMessage("Handled server error captured! Sentry Event ID received.");
      }
    } catch (err: any) {
      setStatusMessage(`Error triggering handled server event: ${err.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#080612] text-white flex flex-col items-center justify-center p-6 selection:bg-[#6C4DFF]/40 selection:text-white">
      <div className="max-w-lg w-full p-8 rounded-3xl border border-white/10 bg-[#0d0920]/95 backdrop-blur-2xl shadow-2xl space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-2xl shadow-[0_0_20px_rgba(168,85,247,0.3)]">
            🧪
          </div>
          <div>
            <div className="text-[10px] font-mono text-[#FFC83D] uppercase tracking-wider font-bold">
              Diagnostics &amp; Verification
            </div>
            <h1 className="text-xl font-black font-heading text-white">
              Sentry Error Monitoring Test
            </h1>
          </div>
        </div>

        <p className="text-xs font-body text-white/60 leading-relaxed">
          Use the controls below to trigger deliberate test events and verify telemetry capture, PII scrubbing, and error boundary responses. (Dev &amp; Staging Only)
        </p>

        {statusMessage && (
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 text-xs font-mono text-white/80 space-y-1">
            <div className="text-white/40 text-[10px] uppercase">Telemetry Status</div>
            <div>{statusMessage}</div>
            {lastEventId && (
              <div className="text-[#a78bff] font-bold">Event ID: {lastEventId}</div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={triggerHandledClientError}
            className="p-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-heading font-bold text-xs text-left transition-all cursor-pointer hover:border-purple-500/40"
          >
            <div className="text-base mb-1">🛡️</div>
            <div>Handled Client Error</div>
            <div className="text-[10px] font-mono text-white/40 mt-0.5">Captures error in-place</div>
          </button>

          <button
            type="button"
            onClick={() => setShouldThrow(true)}
            className="p-3.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-300 font-heading font-bold text-xs text-left transition-all cursor-pointer"
          >
            <div className="text-base mb-1">💥</div>
            <div>Uncaught Client Error</div>
            <div className="text-[10px] font-mono text-red-200/50 mt-0.5">Tests React Error Boundary</div>
          </button>

          <button
            type="button"
            onClick={triggerServerHandled}
            className="p-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-heading font-bold text-xs text-left transition-all cursor-pointer hover:border-blue-500/40"
          >
            <div className="text-base mb-1">📡</div>
            <div>Handled Server API Error</div>
            <div className="text-[10px] font-mono text-white/40 mt-0.5">Calls /api/sentry-test?type=handled</div>
          </button>

          <button
            type="button"
            onClick={triggerServerUncaught}
            className="p-3.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 font-heading font-bold text-xs text-left transition-all cursor-pointer"
          >
            <div className="text-base mb-1">🖥️</div>
            <div>Uncaught Server API Error</div>
            <div className="text-[10px] font-mono text-amber-200/50 mt-0.5">Calls /api/sentry-test?type=uncaught</div>
          </button>
        </div>

        <div className="pt-3 border-t border-white/8 flex items-center justify-between text-xs">
          <Link href="/dashboard" className="text-white/60 hover:text-white transition-colors">
            ← Return to Dashboard
          </Link>
          <span className="text-white/30 font-mono text-[10px]">Disabled in Production</span>
        </div>
      </div>
    </div>
  );
}
