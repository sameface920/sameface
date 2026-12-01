"use client";

export default function DraftBanner() {
  const isProduction =
    process.env.NODE_ENV === "production" &&
    (process.env.APP_ENV === "production" ||
      process.env.NEXT_PUBLIC_APP_ENV === "production");

  if (isProduction) return null;

  return (
    <div
      role="alert"
      className="w-full bg-amber-500/15 border-b border-amber-500/30 text-amber-900 dark:text-amber-200 py-2.5 px-4 text-center text-xs sm:text-sm font-heading font-bold flex items-center justify-center gap-2 print:hidden backdrop-blur-sm"
    >
      <span className="text-base" aria-hidden="true">⚠️</span>
      <span>
        <strong>Notice:</strong> Draft, pending legal review. Do not rely on unverified clauses before commercial launch.
      </span>
    </div>
  );
}
