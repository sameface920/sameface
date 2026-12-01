import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import SfThemeToggle from "@/components/sf/SfThemeToggle";
import SfLogo from "@/components/sf/SfLogo";
import {
  SEMANTIC_COLORS,
  TYPOGRAPHY,
  SPACING,
  RADII,
  ELEVATION_SHADOWS,
  MOTION,
  CONTRAST_PAIRS,
  RAW_BRAND_PALETTE,
} from "../../../../tokens/source";
import { calculateContrastRatio } from "../../../../tokens/contrast";

export const metadata: Metadata = {
  title: "Design Tokens Showcase — Developer Preview",
  robots: { index: false, follow: false },
};

/**
 * /newhomepage/design-tokens
 * Developer-only token showcase route.
 * Returns 404 in production.
 */
export default function DesignTokensShowcasePage() {
  if (process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_ALLOW_SHOWCASE !== "true") {
    notFound();
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between pb-8 mb-12 border-b border-sf-border gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-sf-pill bg-sf-brand-subtle text-sf-brand text-xs font-semibold uppercase tracking-wider mb-2">
            Developer Preview Only
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-sf-heading text-sf-text tracking-tight">
            Sameface Design Tokens & Theme Showcase
          </h1>
          <p className="text-sm text-sf-text-muted mt-2 max-w-2xl">
            Live interactive documentation for all semantic colors, contrast ratios, typography,
            spacing, elevation, and component primitives strictly scoped to <code className="font-sf-mono text-xs px-1.5 py-0.5 rounded-sf-sm bg-sf-surface-sunken">.sf-root</code>.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <SfThemeToggle />
        </div>
      </div>

      {/* ── 1. Color Swatches (Side-by-side Light & Dark) ── */}
      <section className="mb-16">
        <h2 className="text-2xl font-bold font-sf-heading text-sf-text mb-6">
          1. Semantic Colors & Tokens
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Object.entries(SEMANTIC_COLORS).map(([name, token]) => (
            <div
              key={name}
              className="p-4 rounded-sf-lg border border-sf-border bg-sf-surface shadow-sf-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs font-bold text-sf-text">
                    sf-{name}
                  </span>
                </div>
                <div className="text-[11px] text-sf-text-subtle mb-3 line-clamp-2">
                  {token.description}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-sf-border text-center text-[10px] font-mono">
                <div>
                  <div
                    className="h-10 rounded-sf-md border border-black/10 shadow-inner mb-1"
                    style={{ backgroundColor: token.light }}
                  />
                  <span className="text-sf-text-muted">Light: {token.light}</span>
                </div>
                <div>
                  <div
                    className="h-10 rounded-sf-md border border-white/10 shadow-inner mb-1"
                    style={{ backgroundColor: token.dark }}
                  />
                  <span className="text-sf-text-muted">Dark: {token.dark}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── 2. WCAG Contrast Audit Table ── */}
      <section className="mb-16">
        <h2 className="text-2xl font-bold font-sf-heading text-sf-text mb-2">
          2. WCAG 2.1 Contrast Ratios
        </h2>
        <p className="text-sm text-sf-text-muted mb-6">
          Enforced in code by automated vitest suite. Normal text required ≥ 4.5:1.
        </p>

        <div className="overflow-x-auto rounded-sf-lg border border-sf-border bg-sf-surface shadow-sf-sm">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-sf-border bg-sf-bg-subtle text-sf-text-muted font-semibold">
                <th className="p-3.5">Contrast Pair</th>
                <th className="p-3.5">Foreground Token</th>
                <th className="p-3.5">Background Token</th>
                <th className="p-3.5 text-center">Light Ratio</th>
                <th className="p-3.5 text-center">Dark Ratio</th>
                <th className="p-3.5 text-center">Requirement</th>
                <th className="p-3.5 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sf-border">
              {CONTRAST_PAIRS.map((pair) => {
                const fgLight = SEMANTIC_COLORS[pair.fgToken]?.light || "#000";
                const bgLight = SEMANTIC_COLORS[pair.bgToken]?.light || "#fff";
                const fgDark = SEMANTIC_COLORS[pair.fgToken]?.dark || "#fff";
                const bgDark = SEMANTIC_COLORS[pair.bgToken]?.dark || "#000";

                const lightRatio = calculateContrastRatio(fgLight, bgLight);
                const darkRatio = calculateContrastRatio(fgDark, bgDark);
                const passed =
                  lightRatio >= pair.minRatio && darkRatio >= pair.minRatio;

                return (
                  <tr key={pair.name} className="hover:bg-sf-bg-subtle/50 transition-colors">
                    <td className="p-3.5 font-medium text-sf-text">{pair.name}</td>
                    <td className="p-3.5 font-mono text-sf-text-muted">
                      sf-{pair.fgToken}
                    </td>
                    <td className="p-3.5 font-mono text-sf-text-muted">
                      sf-{pair.bgToken}
                    </td>
                    <td className="p-3.5 text-center font-bold">
                      <span
                        className={`px-2 py-0.5 rounded-sf-sm ${
                          lightRatio >= pair.minRatio
                            ? "bg-sf-success-subtle text-sf-success-text"
                            : "bg-sf-danger-subtle text-sf-danger-text"
                        }`}
                      >
                        {lightRatio}:1
                      </span>
                    </td>
                    <td className="p-3.5 text-center font-bold">
                      <span
                        className={`px-2 py-0.5 rounded-sf-sm ${
                          darkRatio >= pair.minRatio
                            ? "bg-sf-success-subtle text-sf-success-text"
                            : "bg-sf-danger-subtle text-sf-danger-text"
                        }`}
                      >
                        {darkRatio}:1
                      </span>
                    </td>
                    <td className="p-3.5 text-center text-sf-text-muted">
                      ≥ {pair.minRatio}:1
                    </td>
                    <td className="p-3.5 text-center font-bold text-sf-success-text">
                      {passed ? "PASS ✓" : "FAIL ✗"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* ── 3. Fluid Typography Scale ── */}
      <section className="mb-16">
        <h2 className="text-2xl font-bold font-sf-heading text-sf-text mb-6">
          3. Fluid Typography (Fredoka & Nunito with clamp())
        </h2>
        <div className="space-y-6 p-6 rounded-sf-lg border border-sf-border bg-sf-surface shadow-sf-sm">
          <div>
            <div className="text-xs font-mono text-sf-text-subtle mb-1">
              --sf-text-display ({TYPOGRAPHY.fontSizes.display})
            </div>
            <div className="text-sf-text font-sf-heading font-extrabold leading-none" style={{ fontSize: "var(--sf-text-display)" }}>
              The Cartoon Studio
            </div>
          </div>
          <div>
            <div className="text-xs font-mono text-sf-text-subtle mb-1">
              --sf-text-h1 ({TYPOGRAPHY.fontSizes.h1})
            </div>
            <div className="text-sf-text font-sf-heading font-bold" style={{ fontSize: "var(--sf-text-h1)" }}>
              Consistent Faces Every Episode
            </div>
          </div>
          <div>
            <div className="text-xs font-mono text-sf-text-subtle mb-1">
              --sf-text-h2 ({TYPOGRAPHY.fontSizes.h2})
            </div>
            <div className="text-sf-text font-sf-heading font-semibold" style={{ fontSize: "var(--sf-text-h2)" }}>
              120+ Languages with Sub-Frame Lip-Sync
            </div>
          </div>
          <div>
            <div className="text-xs font-mono text-sf-text-subtle mb-1">
              --sf-text-body-lg & body ({TYPOGRAPHY.fontSizes["body-lg"]})
            </div>
            <p className="text-sf-text-muted font-sf-body max-w-2xl" style={{ fontSize: "var(--sf-text-body-lg)" }}>
              Our proprietary Latent Character DNA Lock™ anchors facial landmarks forever. Create series, broadcast across platforms, and retain full commercial IP rights.
            </p>
          </div>
        </div>
      </section>

      {/* ── 4. Spacing & Radius ── */}
      <section className="mb-16 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-2xl font-bold font-sf-heading text-sf-text mb-6">
            4. Spacing Scale (4px base)
          </h2>
          <div className="space-y-2 p-6 rounded-sf-lg border border-sf-border bg-sf-surface shadow-sf-sm">
            {Object.entries(SPACING).map(([key, val]) => (
              <div key={key} className="flex items-center gap-4 text-xs font-mono">
                <span className="w-12 text-sf-text-muted">sf-{key}</span>
                <span className="w-12 text-sf-text-subtle">{val}</span>
                <div
                  className="h-4 rounded-sf-sm bg-sf-brand"
                  style={{ width: val }}
                />
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold font-sf-heading text-sf-text mb-6">
            5. Border Radii
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-6 rounded-sf-lg border border-sf-border bg-sf-surface shadow-sf-sm">
            {Object.entries(RADII).map(([key, val]) => (
              <div
                key={key}
                className="p-4 border-2 border-sf-brand text-center text-xs font-mono flex flex-col items-center justify-center h-24 bg-sf-brand-subtle"
                style={{ borderRadius: val }}
              >
                <span className="font-bold text-sf-text">sf-{key}</span>
                <span className="text-sf-text-muted text-[10px] mt-1">{val}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 5. Elevation Shadows ── */}
      <section className="mb-16">
        <h2 className="text-2xl font-bold font-sf-heading text-sf-text mb-6">
          6. Elevation Shadows (Light & Dark Tuned)
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
          {Object.entries(ELEVATION_SHADOWS).map(([key, token]) => (
            <div
              key={key}
              className={`p-6 rounded-sf-lg border border-sf-border bg-sf-surface text-center shadow-sf-${key}`}
            >
              <div className="font-sf-heading font-bold text-sf-text text-lg capitalize mb-1">
                {key}
              </div>
              <div className="text-[11px] text-sf-text-subtle">
                {token.description}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── 6. Interactive Component Samples ── */}
      <section className="mb-16">
        <h2 className="text-2xl font-bold font-sf-heading text-sf-text mb-6">
          7. Interactive Components & Chips
        </h2>
        <div className="p-8 rounded-sf-xl border border-sf-border bg-sf-surface shadow-sf-md space-y-8">
          {/* Buttons */}
          <div>
            <h3 className="text-sm font-bold font-sf-heading text-sf-text mb-3">
              Action Buttons
            </h3>
            <div className="flex flex-wrap gap-4">
              <button className="px-5 py-2.5 rounded-sf-md bg-sf-brand text-sf-text-on-brand font-semibold text-sm hover:bg-sf-brand-hover shadow-sf-sm transition-colors cursor-pointer">
                Primary Brand
              </button>
              <button className="px-5 py-2.5 rounded-sf-md bg-sf-accent text-sf-text-on-accent font-bold text-sm hover:bg-sf-accent-hover shadow-sf-sm transition-colors cursor-pointer">
                Accent Action
              </button>
              <button className="px-5 py-2.5 rounded-sf-md bg-sf-surface-sunken text-sf-text border border-sf-border font-medium text-sm hover:border-sf-border-strong transition-colors cursor-pointer">
                Secondary Sunken
              </button>
              <button className="px-5 py-2.5 rounded-sf-md border-2 border-sf-brand text-sf-brand font-bold text-sm hover:bg-sf-brand-subtle transition-colors cursor-pointer">
                Outline Brand
              </button>
            </div>
          </div>

          {/* Job State Status Chips */}
          <div>
            <h3 className="text-sm font-bold font-sf-heading text-sf-text mb-3">
              Job State Status Chips
            </h3>
            <div className="flex flex-wrap gap-3">
              <span className="px-3 py-1 rounded-sf-pill text-xs font-semibold bg-sf-status-draft-bg text-sf-status-draft-text border border-sf-border">
                ● Draft (Unpublished)
              </span>
              <span className="px-3 py-1 rounded-sf-pill text-xs font-semibold bg-sf-status-queued-bg text-sf-status-queued-text border border-sf-status-queued-text/20">
                ⌛ Queued in Cluster
              </span>
              <span className="px-3 py-1 rounded-sf-pill text-xs font-semibold bg-sf-status-rendering-bg text-sf-status-rendering-text border border-sf-status-rendering-text/20 animate-pulse">
                ⚡ Rendering 4K (62%)
              </span>
              <span className="px-3 py-1 rounded-sf-pill text-xs font-semibold bg-sf-status-ready-bg text-sf-status-ready-text border border-sf-status-ready-text/20">
                ✓ Ready for Broadcast
              </span>
              <span className="px-3 py-1 rounded-sf-pill text-xs font-semibold bg-sf-status-failed-bg text-sf-status-failed-text border border-sf-status-failed-text/20">
                ✕ Generation Failed
              </span>
            </div>
          </div>

          {/* Form Inputs & Focus Rings */}
          <div>
            <h3 className="text-sm font-bold font-sf-heading text-sf-text mb-3">
              Inputs & Focus Rings (2px with forced-colors support)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
              <input
                type="text"
                placeholder="Enter character name..."
                defaultValue="Sam the Fox"
                className="w-full px-4 py-2.5 rounded-sf-md border border-sf-border bg-sf-surface text-sf-text placeholder:text-sf-text-subtle text-sm focus:outline-none focus:ring-2 focus:ring-sf-focus-ring"
              />
              <select className="w-full px-4 py-2.5 rounded-sf-md border border-sf-border bg-sf-surface text-sf-text text-sm focus:outline-none focus:ring-2 focus:ring-sf-focus-ring cursor-pointer">
                <option>English (US Studio)</option>
                <option>Japanese (Anime VA)</option>
                <option>Hindi (Indian Regional)</option>
                <option>Spanish (Castilian)</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Branding */}
      <div className="pt-8 border-t border-sf-border flex items-center justify-between text-xs text-sf-text-subtle">
        <SfLogo size={28} />
        <span>Design Token System v1.0 · Scoped exclusively to /newhomepage</span>
      </div>
    </div>
  );
}
