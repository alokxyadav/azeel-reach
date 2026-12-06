"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useApp } from "./AppProvider";
import { PageSkeleton } from "./ui";

/** Client-side route guard + onboarding redirect. Data access itself is protected server-side by RLS/API checks. */
export function Guard({ children, allowIncomplete = false }: { children: ReactNode; allowIncomplete?: boolean }) {
  const { ready, user, data } = useApp(); const router = useRouter(); const path = usePathname();
  useEffect(() => {
    if (!ready) return;
    if (!user) router.replace(`/login?next=${encodeURIComponent(path)}`);
    else if (!allowIncomplete && !data.profile.onboarding_completed) router.replace("/onboarding");
  }, [ready, user, data.profile.onboarding_completed, allowIncomplete, router, path]);
  if (!ready || !user || (!allowIncomplete && !data.profile.onboarding_completed)) return <PageSkeleton />;
  return <>{children}</>;
}
