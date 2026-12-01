/**
 * Sameface English Message Catalog for States & Views
 * Follows copy rules:
 * - Say what this place is for
 * - Say what to do next
 * - Exactly one clear primary action
 * - No blame, no sarcastic jokes, no exclamation overload
 */

export interface EmptyStateMessage {
  title: string;
  description: string;
  primaryActionLabel?: string;
  secondaryActionLabel?: string;
}

export type EmptyStateDomainKey =
  | "characters"
  | "series"
  | "episodes"
  | "library"
  | "voices"
  | "billing"
  | "notifications"
  | "search"
  | "team";

export const EMPTY_STATE_MESSAGES: Record<
  EmptyStateDomainKey,
  {
    firstUse: EmptyStateMessage;
    filtered: EmptyStateMessage;
    noAccess?: EmptyStateMessage;
  }
> = {
  characters: {
    firstUse: {
      title: "Create your first consistent character",
      description: "Generate consistent faces and multi-angle turnarounds across all your episode scenes.",
      primaryActionLabel: "Create Character",
      secondaryActionLabel: "Browse Presets",
    },
    filtered: {
      title: "No characters match your search",
      description: "Try adjusting your filters or search terms to find what you are looking for.",
      primaryActionLabel: "Clear Filters",
    },
    noAccess: {
      title: "Character studio access restricted",
      description: "You need creator permissions to view or generate characters in this workspace.",
      primaryActionLabel: "Request Access",
    },
  },

  series: {
    firstUse: {
      title: "No series created yet",
      description: "Organize your stories, seasons, and continuity assets in a unified series hub.",
      primaryActionLabel: "New Series",
    },
    filtered: {
      title: "No series match your search",
      description: "Clear filters or search by a different series title or genre tag.",
      primaryActionLabel: "Clear Filters",
    },
  },

  episodes: {
    firstUse: {
      title: "Your storyboard is ready for episode 1",
      description: "Start scripting and generating shots with persistent character consistency.",
      primaryActionLabel: "Create Episode",
    },
    filtered: {
      title: "No episodes found",
      description: "No episodes match the selected season, status, or search query.",
      primaryActionLabel: "Clear Filters",
    },
  },

  library: {
    firstUse: {
      title: "Your media library is empty",
      description: "Upload reference portraits, background plates, or generated audio files.",
      primaryActionLabel: "Upload Assets",
    },
    filtered: {
      title: "No media assets found",
      description: "Try clearing selected file type, tag, or date filters.",
      primaryActionLabel: "Reset Filters",
    },
  },

  voices: {
    firstUse: {
      title: "Clone or select a character voice",
      description: "Attach high-fidelity Indian-language and multilingual voices to your cast.",
      primaryActionLabel: "Add Voice",
    },
    filtered: {
      title: "No voices found",
      description: "No voices match your language, gender, or accent filter selections.",
      primaryActionLabel: "Reset Filters",
    },
  },

  billing: {
    firstUse: {
      title: "No billing history yet",
      description: "Invoices and subscription top-ups will be listed here after your first transaction.",
      primaryActionLabel: "View Plans",
    },
    filtered: {
      title: "No transactions match this date range",
      description: "Try broadening your date filter or invoice status selection.",
      primaryActionLabel: "Reset Dates",
    },
  },

  notifications: {
    firstUse: {
      title: "You are all caught up",
      description: "Render completions, shared project alerts, and billing receipts will appear here.",
      primaryActionLabel: "Check Status",
    },
    filtered: {
      title: "No notifications found",
      description: "No alerts match the selected unread or category filter.",
      primaryActionLabel: "Show All",
    },
  },

  search: {
    firstUse: {
      title: "Search across Sameface",
      description: "Find characters, scenes, audio tracks, and project documents in one place.",
    },
    filtered: {
      title: "No results match your query",
      description: "Check your spelling or try broader keywords.",
      primaryActionLabel: "Clear Search",
    },
  },

  team: {
    firstUse: {
      title: "Collaborate with your creative team",
      description: "Invite animators, writers, and directors to collaborate on your productions.",
      primaryActionLabel: "Invite Member",
    },
    filtered: {
      title: "No team members found",
      description: "No members match the selected role or department filter.",
      primaryActionLabel: "Reset Filter",
    },
  },
};

export const ERROR_MESSAGES: Record<
  string,
  { title: string; description: string; primaryActionLabel?: string }
> = {
  "forbidden": {
    title: "Access Restricted",
    description: "You do not have permission to view or edit this resource.",
    primaryActionLabel: "Ask Workspace Owner",
  },
  "not-found": {
    title: "Page or Resource Not Found",
    description: "The item you requested may have moved, been renamed, or deleted.",
    primaryActionLabel: "Return to Dashboard",
  },
  "offline": {
    title: "You are currently offline",
    description: "Check your internet connection. Your changes will sync once connection is restored.",
    primaryActionLabel: "Try Reconnecting",
  },
  "rate-limited": {
    title: "Too Many Requests",
    description: "You have temporarily reached the rate limit. Please pause for a few seconds before retrying.",
    primaryActionLabel: "Retry Now",
  },
  "insufficient-credits": {
    title: "Generation Balance Depleted",
    description: "You need additional render credits to generate this video or audio scene.",
    primaryActionLabel: "Top Up Credits",
  },
  "provider-unavailable": {
    title: "AI Inference Temporarily Unavailable",
    description: "Our compute cluster is experiencing heavy demand. We are retrying automatically.",
    primaryActionLabel: "Check Status",
  },
  "conflict": {
    title: "Version Conflict Detected",
    description: "Another collaborator updated this scene while you were editing.",
    primaryActionLabel: "Review Differences",
  },
  "error-initial": {
    title: "Unable to load content",
    description: "An unexpected error occurred while fetching this data.",
    primaryActionLabel: "Retry",
  },
  "error-stale": {
    title: "Failed to update latest changes",
    description: "We are showing previously cached data. Retrying will refresh with the latest server state.",
    primaryActionLabel: "Refresh",
  },
};
