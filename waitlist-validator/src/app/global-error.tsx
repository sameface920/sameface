"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect, useState } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [eventId, setEventId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Capture to Sentry and store the unique eventId
    const id = Sentry.captureException(error);
    if (id) {
      setEventId(id);
    }
  }, [error]);

  const copyErrorId = () => {
    if (eventId) {
      navigator.clipboard.writeText(eventId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <html lang="en">
      <body className="min-h-screen bg-[#080612] text-white flex flex-col items-center justify-center p-6 font-sans selection:bg-[#6C4DFF]/30 selection:text-white">
        <div className="max-w-md w-full p-8 rounded-3xl border border-white/10 bg-[#0d0920]/95 backdrop-blur-2xl text-center space-y-5 shadow-2xl relative overflow-hidden">
          {/* Ambient red glow */}
          <div className="absolute -top-12 -right-12 w-36 h-36 bg-red-500/20 blur-3xl rounded-full pointer-events-none" />

          <div className="w-14 h-14 rounded-2xl bg-red-500/15 border border-red-500/30 flex items-center justify-center text-3xl mx-auto shadow-[0_0_20px_rgba(239,68,68,0.3)]">
            ⚠️
          </div>

          <div className="space-y-1">
            <h2 className="text-xl font-bold font-heading text-white">Application Error</h2>
            <p className="text-xs text-white/60 leading-relaxed font-body">
              An unexpected issue occurred. Our automated monitoring has recorded this incident for investigation.
            </p>
          </div>

          {/* Sentry Event ID Box */}
          {eventId && (
            <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/8 text-left space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-white/40">
                <span>Incident Reference ID</span>
                <span className="text-emerald-400">Captured in Sentry</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <code className="text-xs font-mono text-[#a78bff] break-all">{eventId}</code>
                <button
                  type="button"
                  onClick={copyErrorId}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/10 text-white text-[11px] font-mono transition-all shrink-0 cursor-pointer"
                >
                  {copied ? "Copied ✓" : "Copy Error ID 📋"}
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2 pt-2">
            <button
              onClick={() => reset()}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#6C4DFF] to-[#FF5C93] hover:brightness-110 text-white font-bold text-xs shadow-lg shadow-[#6C4DFF]/30 transition-all cursor-pointer"
            >
              Try Again ↺
            </button>
            <a
              href="mailto:work@sameface.in"
              className="text-xs text-white/50 hover:text-white transition-colors underline font-body pt-1"
            >
              Contact SameFace AI Support
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
