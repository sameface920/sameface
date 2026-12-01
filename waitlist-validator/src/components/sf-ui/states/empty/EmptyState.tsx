import React, { ReactNode } from "react";
import { Button } from "../../button/Button";
import {
  EMPTY_STATE_MESSAGES,
  EmptyStateDomainKey,
  EmptyStateMessage,
} from "../messages";
import { IllustrationCharacters } from "./illustrations/IllustrationCharacters";
import { IllustrationEpisodes } from "./illustrations/IllustrationEpisodes";
import { IllustrationLibrary } from "./illustrations/IllustrationLibrary";
import { IllustrationSearch } from "./illustrations/IllustrationSearch";
import { IllustrationBilling } from "./illustrations/IllustrationBilling";
import { IllustrationNotifications } from "./illustrations/IllustrationNotifications";
import styles from "./EmptyState.module.css";

export type EmptyStateVariant =
  | "first-use"
  | "filtered"
  | "no-access"
  | "cleared"
  | "not-yet";

export interface ActionDescriptor {
  label: string;
  onClick?: () => void;
  href?: string;
  icon?: ReactNode;
}

export interface EmptyStateProps {
  variant?: EmptyStateVariant;
  domainKey?: EmptyStateDomainKey;
  illustration?: ReactNode;
  title?: string;
  description?: string;
  headingLevel?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  primaryAction?: ReactNode | ActionDescriptor;
  secondaryAction?: ReactNode | ActionDescriptor;
  compact?: boolean;
  "aria-label"?: string;
  className?: string;
}

function getDefaultIllustration(domainKey?: EmptyStateDomainKey, compact?: boolean) {
  const size = compact ? 80 : 120;
  switch (domainKey) {
    case "characters":
      return <IllustrationCharacters size={size} />;
    case "episodes":
    case "series":
      return <IllustrationEpisodes size={size} />;
    case "library":
    case "voices":
      return <IllustrationLibrary size={size} />;
    case "search":
      return <IllustrationSearch size={size} />;
    case "billing":
      return <IllustrationBilling size={size} />;
    case "notifications":
      return <IllustrationNotifications size={size} />;
    default:
      return <IllustrationLibrary size={size} />;
  }
}

export function EmptyState({
  variant = "first-use",
  domainKey,
  illustration,
  title,
  description,
  headingLevel = "h2",
  primaryAction,
  secondaryAction,
  compact = false,
  "aria-label": ariaLabel,
  className = "",
}: EmptyStateProps) {
  // Resolve messages from catalog if domainKey provided
  let catalogMessage: EmptyStateMessage | undefined;
  if (domainKey && EMPTY_STATE_MESSAGES[domainKey]) {
    const domain = EMPTY_STATE_MESSAGES[domainKey];
    if (variant === "filtered") {
      catalogMessage = domain.filtered;
    } else if (variant === "no-access" && domain.noAccess) {
      catalogMessage = domain.noAccess;
    } else {
      catalogMessage = domain.firstUse;
    }
  }

  const resolvedTitle = title || catalogMessage?.title || "No items found";
  const resolvedDescription = description || catalogMessage?.description || "";
  const resolvedPrimaryLabel = catalogMessage?.primaryActionLabel;
  const resolvedSecondaryLabel = catalogMessage?.secondaryActionLabel;

  const resolvedIllustration = illustration !== undefined
    ? illustration
    : getDefaultIllustration(domainKey, compact);

  const headingTag = headingLevel;

  const renderAction = (action: ReactNode | ActionDescriptor | undefined, isPrimary: boolean, defaultLabel?: string) => {
    if (!action && !defaultLabel) return null;
    if (React.isValidElement(action)) return action;

    const desc = action as ActionDescriptor | undefined;
    const label = desc?.label || defaultLabel;
    if (!label) return null;

    return (
      <Button
        variant={isPrimary ? "primary" : "outline"}
        size={compact ? "sm" : "md"}
        onClick={desc?.onClick}
      >
        {desc?.icon && <span style={{ marginInlineEnd: 6 }}>{desc.icon}</span>}
        {label}
      </Button>
    );
  };

  return (
    <section
      role="region"
      aria-label={ariaLabel || resolvedTitle}
      className={`${styles.emptyRoot} ${compact ? styles.compact : ""} ${className}`.trim()}
    >
      {resolvedIllustration && (
        <div className={styles.illustrationSlot} aria-hidden="true">
          {resolvedIllustration}
        </div>
      )}

      {React.createElement(
        headingTag,
        { className: styles.title },
        resolvedTitle
      )}

      {resolvedDescription && (
        <p className={styles.description}>{resolvedDescription}</p>
      )}

      {(primaryAction || secondaryAction || resolvedPrimaryLabel || resolvedSecondaryLabel) && (
        <div className={styles.actionsContainer}>
          {renderAction(primaryAction, true, resolvedPrimaryLabel)}
          {renderAction(secondaryAction, false, resolvedSecondaryLabel)}
        </div>
      )}
    </section>
  );
}
