/** Browser voice stand-in until recorded voice lines arrive. Fails quietly. */
export function say(text: string, pitch = 1.2) {
  try {
    const s = window.speechSynthesis;
    if (!s) return;
    s.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.pitch = pitch;
    u.rate = 0.95;
    s.speak(u);
  } catch {
    /* no voice available */
  }
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
