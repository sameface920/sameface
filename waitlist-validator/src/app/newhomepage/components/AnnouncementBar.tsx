"use client";

import React from "react";
import Link from "next/link";
import { getLaunchConfig } from "@/config/launch-client";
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
          {getLaunchConfig().announcement.messageKey}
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

function getLaunchConfig() {
  return {
    mode: process.env.NEXT_PUBLIC_LAUNCH_MODE === 'live' ? 'live' : 'waitlist',
    waitlistUrl: process.env.NEXT_PUBLIC_WAITLIST_URL || 'https://sameface.in/waitlist',
    appUrl: process.env.NEXT_PUBLIC_APP_URL || 'https://sameface.in/app',
    signupUrl: process.env.NEXT_PUBLIC_SIGNUP_URL || 'https://sameface.in/signup',
    loginUrl: process.env.NEXT_PUBLIC_LOGIN_URL || 'https://sameface.in/login',
    announcement: {
      enabled: process.env.NEXT_PUBLIC_ANNOUNCEMENT_ENABLED === 'true',
      messageKey: 'announcement.default',
      href: process.env.NEXT_PUBLIC_ANNOUNCEMENT_HREF,
    },
    flags: {
      showInceptionBadge: process.env.NEXT_PUBLIC_SHOW_INCEPTION_BADGE === 'true',
      showLanguageSelector: false,
      showThemeToggle: true,
    },
  };
}