import type { Metadata } from "next";
import SiteHeader from "@/components/marketing/SiteHeader";
import SiteFooter from "@/components/marketing/SiteFooter";
import { SAMEFACE_BRAND } from "@/config/sameface";

export const metadata: Metadata = {
  title: "Contact & Support — Sameface",
  description:
    "Get in touch with the Sameface team. Questions about plans, Character Lock, or custom enterprise GPU clusters.",
  alternates: { canonical: `${SAMEFACE_BRAND.url}/contact` },
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#FFFDF8] dark:bg-[#0E0C1C] text-[#1F1B3A] dark:text-zinc-100 transition-colors">
      <SiteHeader />

      <main className="py-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFC83D]/25 text-[#1F1B3A] dark:text-[#FFC83D] border-2 border-[#1F1B3A] dark:border-white/20 font-heading font-black text-xs uppercase tracking-wider mb-4 shadow-[2px_2px_0px_0px_#1F1B3A]">
            ✉️ We Are Here To Help
          </span>
          <h1 className="text-4xl sm:text-5xl font-black font-heading text-[#1F1B3A] dark:text-white tracking-tight mb-4">
            Contact the Sameface Team
          </h1>
          <p className="text-base sm:text-lg text-[#1F1B3A]/70 dark:text-zinc-300 font-body leading-relaxed">
            Have questions about Character Lock, enterprise custom pipelines, or your subscription? We typically reply within 24 business hours.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* Contact Details Column */}
          <div className="md:col-span-5 space-y-4">
            <div className="p-6 rounded-3xl border-3 border-[#1F1B3A] dark:border-white/20 bg-white dark:bg-[#16132D] shadow-[6px_6px_0px_0px_#1F1B3A] dark:shadow-[6px_6px_0px_0px_#6C4DFF]">
              <span className="text-2xl mb-2 block">📬</span>
              <h3 className="font-heading font-black text-lg text-[#1F1B3A] dark:text-white mb-1">
                Direct Email
              </h3>
              <p className="text-xs font-body text-[#1F1B3A]/70 dark:text-zinc-400 mb-3">
                For partnerships, press, or account support:
              </p>
              <a
                href={`mailto:${SAMEFACE_BRAND.contactEmail}`}
                className="font-heading font-bold text-sm text-[#6C4DFF] dark:text-[#FFC83D] underline"
              >
                {SAMEFACE_BRAND.contactEmail}
              </a>
            </div>

            <div className="p-6 rounded-3xl border-3 border-[#1F1B3A] dark:border-white/20 bg-[#FFF4D6] dark:bg-[#1F1B3A] shadow-[4px_4px_0px_0px_#1F1B3A]">
              <span className="text-2xl mb-2 block">⚡</span>
              <h3 className="font-heading font-black text-lg text-[#1F1B3A] dark:text-white mb-1">
                Response Window
              </h3>
              <p className="text-xs font-body text-[#1F1B3A]/80 dark:text-zinc-300 leading-relaxed">
                Monday to Friday: Under 24 hours. Weekend inquiries will be answered on Monday morning.
              </p>
            </div>

            <div className="p-6 rounded-3xl border-2 border-dashed border-[#1F1B3A]/30 dark:border-white/20 text-xs font-body text-[#1F1B3A]/70 dark:text-zinc-400">
              Looking for answers right now? Check out our{" "}
              <a href="/pricing#faq" className="font-bold text-[#6C4DFF] dark:text-[#FFC83D] underline">
                Frequently Asked Questions
              </a>
              .
            </div>
          </div>

          {/* Contact Form Column */}
          <div className="md:col-span-7">
            <form
              action="mailto:work@sameface.in"
              method="GET"
              className="p-6 sm:p-8 rounded-3xl border-3 border-[#1F1B3A] dark:border-white/20 bg-white dark:bg-[#16132D] shadow-[6px_6px_0px_0px_#1F1B3A] dark:shadow-[6px_6px_0px_0px_#6C4DFF] space-y-4"
            >
              <div>
                <label className="block text-xs font-heading font-bold uppercase tracking-wider text-[#1F1B3A] dark:text-zinc-300 mb-1.5">
                  Your Name
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="e.g. Alex Miller"
                  className="w-full px-4 py-3 rounded-2xl border-2 border-[#1F1B3A]/20 dark:border-white/10 bg-[#FFFDF8] dark:bg-black/30 text-sm font-body focus:outline-none focus:border-[#6C4DFF]"
                />
              </div>

              <div>
                <label className="block text-xs font-heading font-bold uppercase tracking-wider text-[#1F1B3A] dark:text-zinc-300 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="alex@example.com"
                  className="w-full px-4 py-3 rounded-2xl border-2 border-[#1F1B3A]/20 dark:border-white/10 bg-[#FFFDF8] dark:bg-black/30 text-sm font-body focus:outline-none focus:border-[#6C4DFF]"
                />
              </div>

              <div>
                <label className="block text-xs font-heading font-bold uppercase tracking-wider text-[#1F1B3A] dark:text-zinc-300 mb-1.5">
                  Topic
                </label>
                <select
                  name="subject"
                  className="w-full px-4 py-3 rounded-2xl border-2 border-[#1F1B3A]/20 dark:border-white/10 bg-[#FFFDF8] dark:bg-black/30 text-sm font-body focus:outline-none focus:border-[#6C4DFF] cursor-pointer"
                >
                  <option value="General Question">General Question</option>
                  <option value="Character Lock Inquiry">Character Lock Inquiry</option>
                  <option value="Studio / Enterprise Tier">Studio / Enterprise Custom Plan</option>
                  <option value="Billing & Credits">Billing & Credits</option>
                  <option value="Bug or Issue">Bug Report or Feedback</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-heading font-bold uppercase tracking-wider text-[#1F1B3A] dark:text-zinc-300 mb-1.5">
                  Message
                </label>
                <textarea
                  name="body"
                  rows={4}
                  required
                  placeholder="Tell us what you are creating or what you need help with..."
                  className="w-full px-4 py-3 rounded-2xl border-2 border-[#1F1B3A]/20 dark:border-white/10 bg-[#FFFDF8] dark:bg-black/30 text-sm font-body focus:outline-none focus:border-[#6C4DFF] resize-none"
                />
              </div>

              <button
                type="submit"
                className="sticker-btn w-full py-3.5 rounded-2xl bg-[#6C4DFF] hover:bg-[#5b3be6] text-white font-heading font-black text-sm tracking-wide shadow-[3px_3px_0px_0px_#1F1B3A] cursor-pointer"
              >
                Send Message →
              </button>
            </form>
          </div>

        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
