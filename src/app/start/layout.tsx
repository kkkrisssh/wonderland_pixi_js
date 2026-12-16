import { FxLayer } from "@/components/motion/FxLayer";
import { TransitionLayer } from "@/components/motion/TransitionLayer";

/** Every onboarding screen shares one effects layer and the cloud transition between screens. */
export default function StartLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <FxLayer />
      <TransitionLayer />
    </>
  );
}
