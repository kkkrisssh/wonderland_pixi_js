"use client";

import { useCallback, useSyncExternalStore } from "react";

export type Explorer = "girl" | "boy";

export interface Profile {
  signIn: "guest" | "google" | null;
  termsAcceptedAt: string | null;
  explorer: Explorer | null;
  nickname: string;
  age: number | null;
  /** Photo Tasks switch on the Promise screen. The prototype starts it ON. */
  photoTasks: boolean;
  /** Not shown during onboarding in the current design; changed later in the Parent Zone. */
  dailyLimitMinutes: number;
  promiseSeen: boolean;
  onboardingDone: boolean;
}

export const DEFAULT_PROFILE: Profile = {
  signIn: null,
  termsAcceptedAt: null,
  explorer: null,
  nickname: "",
  age: null,
  photoTasks: true,
  dailyLimitMinutes: 20,
  promiseSeen: false,
  onboardingDone: false,
};

const KEY = "abcd-wonderland-profile-v1";
const listeners = new Set<() => void>();
let cache: { raw: string | null; value: Profile } = { raw: null, value: DEFAULT_PROFILE };

function read(): Profile {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw !== cache.raw) {
      cache = { raw, value: raw ? { ...DEFAULT_PROFILE, ...JSON.parse(raw) } : DEFAULT_PROFILE };
    }
  } catch {
    /* storage blocked: stay on the defaults */
  }
  return cache.value;
}

function write(next: Profile) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    cache = { raw: JSON.stringify(next), value: next };
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

const noop = () => () => {};

/** True once the page is running in the browser (storage can be read). */
export function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}

export function useProfile() {
  const profile = useSyncExternalStore(subscribe, read, () => DEFAULT_PROFILE);
  const update = useCallback((patch: Partial<Profile>) => write({ ...read(), ...patch }), []);
  const reset = useCallback(() => write(DEFAULT_PROFILE), []);
  return { profile, update, reset };
}
