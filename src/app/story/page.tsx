"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useHydrated, useProfile } from "@/lib/profile";

/** Placeholder for what comes after onboarding (story video, then the world map). */
export default function StoryPlaceholder() {
  const router = useRouter();
  const hydrated = useHydrated();
  const { profile, reset } = useProfile();

  useEffect(() => {
    if (hydrated && !profile.onboardingDone) router.replace("/start/loading");
  }, [hydrated, profile.onboardingDone, router]);

  if (!hydrated || !profile.onboardingDone) return null;
  return (
    <main className="fixed inset-0 grid place-items-center bg-sky-400 p-6">
      <div className="max-w-md rounded-3xl border-8 border-amber-300 bg-amber-50 p-8 text-center shadow-xl">
        <h1 className="text-3xl font-extrabold text-indigo-900">Hello, {profile.nickname || "kid"}!</h1>
        <p className="mt-3 text-lg font-semibold text-indigo-900">
          Onboarding is complete. The story video and the Wonderland map come next.
        </p>
        <dl className="mt-4 text-left text-base font-semibold text-indigo-900/80">
          <div>Explorer: {profile.explorer}</div>
          <div>Age: {profile.age}</div>
          <div>Photo Tasks: {profile.photoTasks ? "on" : "off"}</div>
          <div>Daily limit: {profile.dailyLimitMinutes} min</div>
        </dl>
        <button
          type="button"
          className="mt-6 rounded-full bg-orange-500 px-8 py-3 text-xl font-extrabold text-white shadow focus-visible:outline-4 focus-visible:outline-yellow-300"
          onClick={() => {
            reset();
            router.push("/start/loading");
          }}
        >
          Replay onboarding
        </button>
      </div>
    </main>
  );
}
