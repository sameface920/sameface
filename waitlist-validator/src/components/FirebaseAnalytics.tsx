"use client";

import { useEffect } from "react";
import { initAnalytics } from "@/lib/firebase";

export default function FirebaseAnalytics() {
  useEffect(() => {
    initAnalytics().catch(() => {
      // Graceful fallback if blocked by adblockers or in non-browser environments
    });
  }, []);

  return null;
}
