/**
 * Semantic version checking for legal documents
 *
 * Rules:
 * - Major bump (e.g., 1.0.0 -> 2.0.0, or no prior acceptance):
 *   Requires a blocking re-acceptance modal.
 * - Minor bump (e.g., 1.0.0 -> 1.1.0):
 *   Requires a dismissible notice.
 * - Patch / Equal (e.g., 1.0.0 -> 1.0.1 or 1.0.0 -> 1.0.0):
 *   Current, no user action required.
 */

export interface VersionDiffResult {
  status: "major" | "minor" | "current";
  storedVersion: string | null;
  currentVersion: string;
}

export function parseSemver(v: string | null | undefined): [number, number, number] | null {
  if (!v || typeof v !== "string") return null;
  const cleaned = v.trim().replace(/^v/, "");
  const parts = cleaned.split(".");
  if (parts.length < 1) return null;

  const major = parseInt(parts[0], 10);
  const minor = parts[1] !== undefined ? parseInt(parts[1], 10) : 0;
  const patch = parts[2] !== undefined ? parseInt(parts[2], 10) : 0;

  if (isNaN(major) || isNaN(minor) || isNaN(patch)) return null;
  return [major, minor, patch];
}

export function checkVersionDiff(
  storedVersion: string | null | undefined,
  currentVersion: string
): VersionDiffResult {
  const current = parseSemver(currentVersion);
  if (!current) {
    throw new Error(`Invalid current version: ${currentVersion}`);
  }

  const stored = parseSemver(storedVersion);

  // If user never accepted (stored is null), treat as major (requires full acceptance)
  if (!stored) {
    return {
      status: "major",
      storedVersion: null,
      currentVersion,
    };
  }

  const [storedMajor, storedMinor, storedPatch] = stored;
  const [currMajor, currMinor, currPatch] = current;

  if (currMajor > storedMajor) {
    return {
      status: "major",
      storedVersion: storedVersion ?? null,
      currentVersion,
    };
  }

  if (currMajor === storedMajor && currMinor > storedMinor) {
    return {
      status: "minor",
      storedVersion: storedVersion ?? null,
      currentVersion,
    };
  }

  return {
    status: "current",
    storedVersion: storedVersion ?? null,
    currentVersion,
  };
}
