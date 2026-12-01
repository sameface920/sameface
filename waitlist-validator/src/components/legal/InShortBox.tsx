import React from "react";

interface InShortBoxProps {
  bullets: string[];
}

export default function InShortBox({ bullets }: InShortBoxProps) {
  if (!bullets || bullets.length === 0) return null;

  return (
    <div
      className="my-8 p-6 rounded-2xl bg-indigo-50/80 dark:bg-[#1A1635] border border-indigo-200/80 dark:border-[#6C4DFF]/30 shadow-sm transition-colors"
      aria-labelledby="in-short-heading"
    >
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xl" aria-hidden="true">💡</span>
        <h3
          id="in-short-heading"
          className="text-base sm:text-lg font-black font-heading text-indigo-950 dark:text-white uppercase tracking-wider"
        >
          In Short
        </h3>
      </div>
      <p className="text-xs font-medium text-indigo-900/70 dark:text-zinc-400 mb-4">
        A quick plain-language summary of key points (the full clauses below govern our legal agreement):
      </p>
      <ul className="space-y-2.5 text-xs sm:text-sm font-body text-indigo-950/85 dark:text-zinc-200">
        {bullets.map((bullet, idx) => (
          <li key={idx} className="flex items-start gap-2.5">
            <span className="text-[#6C4DFF] font-bold mt-0.5" aria-hidden="true">✓</span>
            <span className="leading-relaxed">{bullet}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
