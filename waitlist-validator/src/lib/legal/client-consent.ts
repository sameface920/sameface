import { auth } from "@/lib/firebase";
import type { ConsentType, ConsentSource } from "@/app/api/legal/consent/route";

export interface RecordConsentParams {
  type: ConsentType;
  source: ConsentSource;
  version?: string;
  withdrawn?: boolean;
}

export async function recordClientConsent({
  type,
  source,
  version,
  withdrawn = false,
}: RecordConsentParams): Promise<{ ok: boolean; consentId?: string; error?: string }> {
  try {
    const user = auth.currentUser;
    if (!user) {
      return { ok: false, error: "No authenticated user session found" };
    }

    const idToken = await user.getIdToken();

    const response = await fetch("/api/legal/consent", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({
        type,
        source,
        version,
        withdrawn,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      return { ok: false, error: data.error || "Failed to record consent" };
    }

    return { ok: true, consentId: data.consentId };
  } catch (err: any) {
    return { ok: false, error: err.message || "Network error recording consent" };
  }
}

export async function recordDualLegalConsent(
  source: ConsentSource
): Promise<{ termsOk: boolean; privacyOk: boolean }> {
  const [termsRes, privacyRes] = await Promise.all([
    recordClientConsent({ type: "terms", source }),
    recordClientConsent({ type: "privacy", source }),
  ]);

  return {
    termsOk: termsRes.ok,
    privacyOk: privacyRes.ok,
  };
}

export async function toggleMarketingConsent(
  optIn: boolean
): Promise<{ ok: boolean; error?: string }> {
  return recordClientConsent({
    type: "marketing",
    source: "settings",
    withdrawn: !optIn,
  });
}
