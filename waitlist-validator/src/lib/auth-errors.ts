// ─────────────────────────────────────────────────────────────
// Enterprise Authentication Error Mapping Engine
// Translates technical Firebase & OAuth error codes into user-friendly,
// actionable recovery instructions with resolution CTAs.
// ─────────────────────────────────────────────────────────────

export interface AuthErrorInfo {
  code: string;
  title: string;
  message: string;
  actionType?: "link_account" | "switch_to_google" | "switch_to_password" | "reset_password" | "resend_verification" | "retry";
  actionLabel?: string;
  actionText?: string;
  actionHref?: string;
  actionLink?: string;
  icon: string;
  level: "warning" | "error" | "info";
  severity?: "warning" | "error" | "info";
}

export function parseAuthError(error: any, emailContext?: string): AuthErrorInfo {
  const res = resolveAuthError(error, emailContext);
  return {
    ...res,
    actionText: res.actionText || res.actionLabel,
    actionLabel: res.actionLabel || res.actionText,
    actionLink: res.actionLink || res.actionHref,
    actionHref: res.actionHref || res.actionLink,
    severity: res.severity || res.level,
    level: res.level || res.severity || "error",
  };
}

function resolveAuthError(error: any, emailContext?: string): AuthErrorInfo {
  if (!error) {
    return {
      code: "UNKNOWN",
      title: "Unknown Error",
      message: "An unexpected error occurred. Please try again.",
      icon: "⚠️",
      level: "error",
    };
  }

  const code: string = error.code || error.error?.code || (typeof error === "string" ? error : "");
  const rawMessage: string = error.message || error.error || "";
  const email = emailContext || error.customData?.email || "";

  switch (code) {
    // ── 1. ACCOUNT COLLISION / DIFFERENT CREDENTIAL ──
    case "auth/account-exists-with-different-credential":
    case "auth/credential-already-in-use":
      return {
        code,
        title: "Account Exists with Different Provider",
        message: email
          ? `An account already exists for ${email} with a different sign-in method. You can link this provider by authenticating with your original credentials.`
          : "An account already exists with this email using a different sign-in method. Please link your accounts to continue.",
        actionType: "link_account",
        actionLabel: "Resolve & Link Accounts →",
        actionHref: `/auth/link-account?email=${encodeURIComponent(email)}&pendingProvider=google.com`,
        icon: "🔗",
        level: "warning",
      };

    case "GOOGLE_ACCOUNT_EXISTS":
    case "auth/google-account-exists":
      return {
        code,
        title: "Google Account Already Registered",
        message: "This email is registered with Google Sign-In. Please sign in with Google or use a different email address.",
        actionType: "switch_to_google",
        actionLabel: "Sign in with Google →",
        icon: "⚡",
        level: "warning",
      };

    case "EMAIL_ALREADY_EXISTS":
    case "auth/email-already-in-use":
      return {
        code,
        title: "Email Already Registered",
        message: "An account with this email address already exists. Please sign in instead or reset your password.",
        actionType: "switch_to_password",
        actionLabel: "Sign In to Account →",
        actionHref: `/login${email ? `?email=${encodeURIComponent(email)}` : ""}`,
        icon: "🔑",
        level: "warning",
      };

    // ── 2. CREDENTIAL & PASSWORD ERRORS ──
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return {
        code,
        title: "Incorrect Credentials",
        message: "The email address or password you entered is incorrect. Please check and try again.",
        actionType: "reset_password",
        actionLabel: "Forgot your password?",
        actionHref: `/forgot-password${email ? `?email=${encodeURIComponent(email)}` : ""}`,
        icon: "🔒",
        level: "error",
      };

    case "auth/user-not-found":
      return {
        code,
        title: "No Account Found",
        message: "No creator studio account was found with this email. Would you like to create one?",
        actionLabel: "Create Free Account (1,000 Credits) →",
        actionHref: `/signup${email ? `?email=${encodeURIComponent(email)}` : ""}`,
        icon: "👤",
        level: "info",
      };

    case "auth/weak-password":
      return {
        code,
        title: "Password Too Weak",
        message: "Your password must be at least 8 characters long and contain a mix of letters, numbers, or symbols.",
        icon: "🛡️",
        level: "warning",
      };

    case "auth/invalid-email":
      return {
        code,
        title: "Invalid Email Format",
        message: "Please enter a valid email address (e.g., name@example.com).",
        icon: "✉️",
        level: "error",
      };

    // ── 3. POPUP & OAUTH ERRORS ──
    case "auth/popup-closed-by-user":
      return {
        code,
        title: "Sign-In Canceled",
        message: "The Google sign-in window was closed before completing authentication.",
        actionType: "retry",
        actionLabel: "Try Google Sign-In Again",
        icon: "↩️",
        level: "info",
      };

    case "auth/popup-blocked":
      return {
        code,
        title: "Popup Window Blocked",
        message: "Your browser prevented the authentication popup from opening. Please enable popups for sameface.in and retry.",
        actionType: "retry",
        actionLabel: "Try Again",
        icon: "🚫",
        level: "warning",
      };

    case "auth/unauthorized-domain":
      return {
        code,
        title: "Unauthorized OAuth Domain",
        message: "This domain is not authorized for OAuth redirects in the Firebase console. Please verify authorized domains.",
        icon: "🌐",
        level: "error",
      };

    // ── 4. SECURITY & RATE LIMITING ──
    case "auth/too-many-requests":
      return {
        code,
        title: "Too Many Attempts",
        message: "Access to this account has been temporarily disabled due to multiple failed login attempts. You can restore access immediately by resetting your password.",
        actionType: "reset_password",
        actionLabel: "Reset Password Immediately →",
        actionHref: `/forgot-password${email ? `?email=${encodeURIComponent(email)}` : ""}`,
        icon: "⏳",
        level: "warning",
      };

    case "auth/user-disabled":
      return {
        code,
        title: "Account Disabled",
        message: "This creator account has been deactivated. Please contact SameFace AI support at work@sameface.in for assistance.",
        icon: "🛑",
        level: "error",
      };

    case "auth/requires-recent-login":
      return {
        code,
        title: "Re-Authentication Required",
        message: "This action is security-sensitive. Please sign in again before proceeding.",
        actionType: "switch_to_password",
        actionLabel: "Sign In Again",
        actionHref: "/login",
        icon: "🔐",
        level: "warning",
      };

    // ── 5. EMAIL ACTION CODES ──
    case "auth/invalid-action-code":
      return {
        code,
        title: "Invalid Security Link",
        message: "This verification or reset link has already been used or was formatted incorrectly.",
        actionType: "reset_password",
        actionLabel: "Request a Fresh Link →",
        actionHref: "/forgot-password",
        icon: "⚠️",
        level: "error",
      };

    case "auth/expired-action-code":
      return {
        code,
        title: "Security Link Expired",
        message: "This link has expired for your security. Please request a new verification or reset link.",
        actionType: "reset_password",
        actionLabel: "Request New Link →",
        actionHref: "/forgot-password",
        icon: "⏰",
        level: "warning",
      };

    // ── 6. NETWORK & SERVER ──
    case "auth/network-request-failed":
      return {
        code,
        title: "Network Connection Error",
        message: "Unable to reach the authentication servers. Please verify your internet connection.",
        actionType: "retry",
        actionLabel: "Retry Connection",
        icon: "📡",
        level: "error",
      };

    default:
      return {
        code: code || "AUTHENTICATION_FAILED",
        title: "Authentication Failed",
        message: rawMessage || "Failed to complete authentication. Please double-check your details and try again.",
        icon: "⚠️",
        level: "error",
      };
  }
}
