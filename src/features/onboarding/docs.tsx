import type { ReactNode } from "react";

export type DocKey = "terms" | "privacy";

export const TERMS_LEAD =
  "Hello, grown-ups! Please read these short terms. Tapping Agree & Continue means a parent or guardian accepts them for the child.";

export const TERMS_SECTIONS: { h: string; p: string }[] = [
  { h: "1. Who can use ABCD Wonderland", p: "The app is made for children aged 3 to 8. A parent or guardian sets it up, agrees to these terms for the child and guides how it is used." },
  { h: "2. What the app does", p: "Children learn letters, numbers, shapes and colours through games, songs, stories and friendly characters. We may add or improve activities over time." },
  { h: "3. Camera and photos", p: "Photo Shelf (Seek & Peek) and the Family Tree use the camera only when the camera button is tapped. Photos stay on this device. They are never uploaded or shared." },
  { h: "4. No ads, no chat", p: "There are no adverts and no in-app chat, so children cannot talk to strangers. Any purchase needs a parent's approval." },
  { h: "5. Data and privacy", p: "We keep only what the app needs: your child's nickname, age and learning progress, stored on this device. We never sell or share it." },
  { h: "6. Parental controls and deleting data", p: "In the Parent Zone you can set daily play time, change settings, and delete your child's profile and photos at any time. Removing the app deletes everything." },
  { h: "7. Contact us", p: "Questions? Use the Support page in the Parent Zone." },
];

export const PRIVACY_SECTIONS: { h: string; p: string }[] = [
  { h: "What we collect", p: "Only your child's nickname, age and learning progress. Nothing else is needed to play." },
  { h: "Where it is kept", p: "Everything is stored on this device. We do not upload it to our servers." },
  { h: "Camera and photos", p: "Photo Shelf (Seek & Peek) and the Family Tree use the camera only when the camera button is tapped. Photos stay on this device and are never uploaded or shared." },
  { h: "No ads, no chat, no selling", p: "There are no adverts, no in-app chat and no tracking. We never sell or share information." },
  { h: "Your choices", p: "From the Parent Zone you can delete your child's profile and photos at any time. Removing the app deletes everything." },
  { h: "Contact us", p: "Questions? Use the Support page in the Parent Zone." },
];

export const LAST_UPDATED = "Last updated: 8 December 2026";
export const DRAFT_NOTE = "Draft for the prototype. Please have this reviewed before the app is released.";

export function DocBody({ doc }: { doc: DocKey }): ReactNode {
  const sections = doc === "terms" ? TERMS_SECTIONS : PRIVACY_SECTIONS;
  return (
    <>
      {doc === "terms" && <p>{TERMS_LEAD}</p>}
      {sections.map((s) => (
        <section key={s.h}>
          <h4>{s.h}</h4>
          <p>{s.p}</p>
        </section>
      ))}
      <p style={{ marginTop: 14, fontSize: 14, opacity: 0.75 }}>{LAST_UPDATED}</p>
    </>
  );
}
