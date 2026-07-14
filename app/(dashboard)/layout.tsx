"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/shell";
import { getMockSession } from "@/lib/api/fixtures";
import { useAuthStore } from "@/lib/stores";

/**
 * Ensures a session exists in the client store (e.g. after hard refresh when
 * the cookie is present but Zustand persist hasn't hydrated yet, or for demos).
 */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const session = useAuthStore((s) => s.session);
  const setSession = useAuthStore((s) => s.setSession);

  useEffect(() => {
    if (!session) {
      // Cookie gated by proxy — hydrate demo session for development UX
      const hasCookie = document.cookie.includes("thewash_session=");
      if (hasCookie) {
        setSession(getMockSession());
      } else {
        router.replace("/login");
      }
    }
  }, [session, setSession, router]);

  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        Loading workspace…
      </div>
    );
  }

  return <DashboardShell>{children}</DashboardShell>;
}
