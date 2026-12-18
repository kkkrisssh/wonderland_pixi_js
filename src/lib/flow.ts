"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { type Profile, useHydrated, useProfile } from "./profile";

export type StartStep =
  | "login"
  | "terms"
  | "welcome"
  | "explorer"
  | "nickname"
  | "age"
  | "promise"
  | "photo-tasks"
  | "ready";

/** Order a child sees the screens in (loading comes first and has no guard). */
export const ORDER: StartStep[] = [
  "login",
  "terms",
  "welcome",
  "explorer",
  "nickname",
  "age",
  "promise",
  "ready",
];

const reachable: Record<StartStep, (p: Profile) => boolean> = {
  login: () => true,
  terms: (p) => !!p.signIn,
  welcome: (p) => !!p.termsAcceptedAt,
  explorer: (p) => !!p.termsAcceptedAt,
  nickname: (p) => !!p.explorer,
  age: (p) => p.nickname.trim().length > 0,
  promise: (p) => p.age !== null,
  // Photo Tasks is not linked in the flow (and not in ORDER), but both its buttons go on to
  // All Set, which needs the Promise done, so it opens only once the Promise has been seen.
  "photo-tasks": (p) => p.promiseSeen,
  ready: (p) => p.promiseSeen,
};

export const path = (s: StartStep) => `/start/${s}`;

export function nextStep(s: StartStep): StartStep | null {
  return ORDER[ORDER.indexOf(s) + 1] ?? null;
}

/** The furthest screen a child can be on with what is saved so far. */
function furthest(p: Profile): StartStep {
  let last: StartStep = "login";
  for (const s of ORDER) {
    if (reachable[s](p)) last = s;
    else break;
  }
  return last;
}

/**
 * Keeps a refresh or a typed address on the right step.
 * Returns true when this screen may be shown.
 */
export function useStepGuard(step: StartStep): boolean {
  const router = useRouter();
  const hydrated = useHydrated();
  const { profile } = useProfile();
  const done = profile.onboardingDone;
  const ok = hydrated && !done && reachable[step](profile);

  useEffect(() => {
    if (!hydrated) return;
    if (done) router.replace("/story");
    else if (!reachable[step](profile)) router.replace(path(furthest(profile)));
  }, [hydrated, done, profile, step, router]);

  return ok;
}
