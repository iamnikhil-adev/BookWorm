import { WormMark } from "@/components/Logo";

/** First-visit splash. Pure CSS (see .splash in globals.css), so it always clears itself, even if JS fails. */
export function Splash() {
  return (
    <div className="splash" aria-hidden="true">
      <div className="flex items-center gap-3">
        <WormMark className="h-20 w-20 sm:h-24 sm:w-24" />
        <span className="d2">BookWorm</span>
      </div>
    </div>
  );
}
