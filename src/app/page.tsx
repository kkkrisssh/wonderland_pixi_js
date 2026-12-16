"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useHydrated, useProfile } from "@/lib/profile";

/** Entry: new visitors start with the loading screen, finished ones go on to the story. */
export default function Home() {
  const router = useRouter();
  const hydrated = useHydrated();
  const { profile } = useProfile();
  useEffect(() => {
    if (hydrated) router.replace(profile.onboardingDone ? "/story" : "/start/loading");
  }, [hydrated, profile.onboardingDone, router]);
  return null;
}
