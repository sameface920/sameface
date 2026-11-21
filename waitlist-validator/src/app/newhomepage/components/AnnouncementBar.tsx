"use client";

import React from "react";
import Link from "next/link";
import { getLaunchConfig } from "../../../../config/launch-client";
import styles from "./AnnouncementBar.module.css";

interface AnnouncementBarProps {
  enabled: boolean;
}

export function AnnouncementBar({ enabled }: AnnouncementBarProps) {
  const config = getLaunchConfig();
  if (!config.announcement.enabled) return null;

  return (
    <div className={styles.bar} role="region" aria-label="Announcement">
      <div className={styles.inner}>
        <p className={styles.message}>
          {config.announcement.messageKey}
        </p>
        {config.announcement.href && (
          <Link
            href={config.announcement.href}
            className={styles.link}
          >
            Learn more
          </Link>
        )}
      </div>
    </div>
  );
}