"use client";

import { useState, FormEvent } from "react";

interface Props {
  isIndic?: boolean;
}

export default function ConnectSection({ isIndic }: Props) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [ideaText, setIdeaText] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [senderName, setSenderName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const email = "work@sameface.in";
  const phone = "9901337379";
  const displayPhone = "+91 9901337379";

  function copyToClipboard(text: string, type: "email" | "phone") {
    navigator.clipboard.writeText(text);
    if (type === "email") {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } else {
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    }
  }

  async function handleSendIdea(e: FormEvent) {
    e.preventDefault();
    if (!senderEmail.includes("@")) {
      setErrorMsg(isIndic ? "कृपया मान्य ईमेल दर्ज करें" : "Please enter a valid email address");
      return;
    }
    if (!ideaText.trim()) {
      setErrorMsg(isIndic ? "कृपया अपना विचार या संदेश लिखें" : "Please describe your idea or message");
      return;
    }

    setErrorMsg("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: senderName.trim(),
          email: senderEmail.trim(),
          message: ideaText.trim(),
        }),
      });

      if (res.ok) {
        setSentSuccess(true);
        setIdeaText("");
      } else {
        setErrorMsg("Failed to send. Please email directly to work@sameface.in");
      }
    } catch {
      setErrorMsg("Failed to send. Please email directly to work@sameface.in");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="connect"
      className="relative py-24 px-4 sm:px-6 lg:px-8 border-t border-zinc-900 bg-gradient-to-b from-black via-[#060a17] to-black overflow-hidden"
    >
      {/* Invisible anchor for #contact */}
      <div id="contact" className="absolute -top-16 left-0" />

      {/* Decorative ambient radial lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[500px] bg-gradient-to-tr from-blue-600/10 via-purple-600/10 to-amber-500/10 blur-[130px] rounded-full"
      />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-400/25 text-blue-300 text-xs font-mono font-bold uppercase tracking-wider">
            <span>💡</span>
            <span>DIRECT CREATOR CONNECT</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            {isIndic ? "कोई विचार या सुझाव है? सीधे संपर्क करें" : "Have an Idea or Feedback? Connect With Us"}
          </h2>

          <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
            {isIndic ? (
              <>
                यदि आपके पास कोई विचार या सुझाव है तो हमें ईमेल करें:{" "}
                <strong className="text-amber-300 underline">work@sameface.in</strong> या कॉल करें:{" "}
                <strong className="text-emerald-400">9901337379</strong>
              </>
            ) : (
              <>
                If you have any idea please email me:{" "}
                <strong className="text-amber-300 underline">work@sameface.in</strong> or call/WhatsApp:{" "}
                <strong className="text-emerald-400">{displayPhone}</strong>
              </>
            )}
          </p>
        </div>

        {/* 2-Column Grid: Left Contact Direct Cards | Right Interactive Idea Drop Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Direct Contact Cards */}
          <div className="lg:col-span-6 space-y-4">
            {/* Card 1: Direct Email */}
            <div className="p-6 rounded-2xl bg-zinc-950/80 border border-white/10 hover:border-amber-400/40 transition-all shadow-xl group">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-300 text-xl flex-shrink-0">
                    ✉️
                  </div>
                  <div>
                    <span className="text-[11px] font-mono uppercase text-zinc-400 tracking-wider">
                      DIRECT CREATOR EMAIL
                    </span>
                    <h3 className="text-lg font-black text-white group-hover:text-amber-300 transition-colors">
                      {email}
                    </h3>
                  </div>
                </div>

                <button
                  onClick={() => copyToClipboard(email, "email")}
                  className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-zinc-300 hover:text-white transition-colors cursor-pointer"
                >
                  {copiedEmail ? "✓ Copied!" : "Copy"}
                </button>
              </div>

              <p className="mt-3 text-xs text-zinc-400 leading-relaxed">
                Send your feature requests, partnership inquiries, or creator feedback directly. We read and reply to every message.
              </p>

              <div className="mt-4 pt-3 border-t border-white/5 flex items-center gap-3">
                <a
                  href={`mailto:${email}`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-bold text-xs shadow-md transition-transform hover:scale-105 active:scale-95"
                >
                  <span>Open Email App</span>
                  <span>→</span>
                </a>
                <span className="text-[11px] text-zinc-500 font-mono">Response within 2-4 hours</span>
              </div>
            </div>

            {/* Card 2: Direct Phone & WhatsApp */}
            <div className="p-6 rounded-2xl bg-zinc-950/80 border border-white/10 hover:border-emerald-400/40 transition-all shadow-xl group">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-300 text-xl flex-shrink-0">
                    📞
                  </div>
                  <div>
                    <span className="text-[11px] font-mono uppercase text-zinc-400 tracking-wider">
                      DIRECT CALL &amp; WHATSAPP
                    </span>
                    <h3 className="text-lg font-black font-mono text-emerald-400 group-hover:text-emerald-300 transition-colors">
                      {displayPhone}
                    </h3>
                  </div>
                </div>

                <button
                  onClick={() => copyToClipboard(phone, "phone")}
                  className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-zinc-300 hover:text-white transition-colors cursor-pointer"
                >
                  {copiedPhone ? "✓ Copied!" : "Copy"}
                </button>
              </div>

              <p className="mt-3 text-xs text-zinc-400 leading-relaxed">
                Call directly or send a message on WhatsApp for instant discussions, custom animations, or pilot trials.
              </p>

              <div className="mt-4 pt-3 border-t border-white/5 flex flex-wrap items-center gap-3">
                <a
                  href={`tel:${phone}`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-transform hover:scale-105 active:scale-95"
                >
                  <span>📞 Call: {phone}</span>
                </a>
                <a
                  href={`https://wa.me/91${phone}?text=Hi%20SameFace%2C%20I%20have%20an%20idea%20for%20the%20platform%3A`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-emerald-300 font-bold text-xs transition-colors"
                >
                  <span>💬 Chat on WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Social Media Presence Cards */}
            <div className="p-4 rounded-2xl bg-zinc-950/60 border border-white/5 flex items-center justify-between text-xs text-zinc-400">
              <span className="font-mono text-[11px]">Official Channels:</span>
              <div className="flex items-center gap-2">
                <a
                  href="https://youtube.com/@samefaceai"
                  target="_blank"
                  rel="noreferrer"
                  className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-red-400 transition-colors"
                >
                  YouTube
                </a>
                <a
                  href="https://instagram.com/sameface.ai"
                  target="_blank"
                  rel="noreferrer"
                  className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-pink-400 transition-colors"
                >
                  Instagram
                </a>
                <a
                  href="https://x.com/sameface_ai"
                  target="_blank"
                  rel="noreferrer"
                  className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white transition-colors"
                >
                  X (Twitter)
                </a>
                <a
                  href="https://discord.gg/sameface"
                  target="_blank"
                  rel="noreferrer"
                  className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-indigo-400 transition-colors"
                >
                  Discord
                </a>
              </div>
            </div>
          </div>

          {/* RIGHT: Direct Idea Drop Box */}
          <div className="lg:col-span-6">
            <div className="p-7 rounded-2xl bg-gradient-to-br from-zinc-950 via-[#070b19] to-black border border-white/10 shadow-2xl relative">
              <div className="mb-5 space-y-1">
                <span className="text-[11px] font-mono uppercase text-blue-400 tracking-wider font-bold">
                  DIRECT IDEA SUBMISSION
                </span>
                <h3 className="text-xl font-black text-white">
                  Send Your Idea Directly to the Founder
                </h3>
                <p className="text-xs text-zinc-400">
                  Have a suggestion for a feature, regional language, or cartoon episode? Tell us below:
                </p>
              </div>

              {sentSuccess ? (
                <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-3">
                  <div className="text-3xl">✨</div>
                  <h4 className="text-base font-bold text-emerald-300">
                    Idea Received by the Founder!
                  </h4>
                  <p className="text-xs text-zinc-300 leading-relaxed max-w-sm mx-auto">
                    Thank you for sharing your thoughts. A copy has been delivered to <strong>work@sameface.in</strong>. We will review it shortly.
                  </p>
                  <button
                    onClick={() => setSentSuccess(false)}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs text-white transition-colors"
                  >
                    Send Another Idea
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSendIdea} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono text-zinc-400 uppercase mb-1">
                        Your Name (Optional)
                      </label>
                      <input
                        type="text"
                        value={senderName}
                        onChange={(e) => setSenderName(e.target.value)}
                        placeholder="Creator name..."
                        className="w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-amber-400/50"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-zinc-400 uppercase mb-1">
                        Your Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={senderEmail}
                        onChange={(e) => setSenderEmail(e.target.value)}
                        placeholder="you@domain.com"
                        className="w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-amber-400/50"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono text-zinc-400 uppercase mb-1">
                      Your Idea / Feedback / Request *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={ideaText}
                      onChange={(e) => setIdeaText(e.target.value)}
                      placeholder="e.g. Can you add Bhojpuri dialect support? Or I have an idea for cartoon YouTube Shorts automation..."
                      className="w-full bg-black/60 border border-white/10 rounded-xl p-3.5 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-amber-400/50 resize-none"
                    />
                  </div>

                  {errorMsg && (
                    <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
                      {errorMsg}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 cursor-pointer"
                  >
                    {submitting ? "Sending..." : "Submit Idea to work@sameface.in 🚀"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
