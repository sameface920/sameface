"use client";

import { useEffect, useRef } from "react";
import { logPageView } from "@/lib/firestore";

export default function PageViewLogger({ idea }: { idea: string }) {
  const logged = useRef(false);

  useEffect(() => {
    if (logged.current) return;
    logged.current = true;
    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      (window as any).requestIdleCallback(
        () => {
          logPageView(idea).catch(() => {});
        },
        { timeout: 3000 }
      );
    } else {
      setTimeout(() => {
        logPageView(idea).catch(() => {});
      }, 2500);
    }
  }, [idea]);

  return null;
}
