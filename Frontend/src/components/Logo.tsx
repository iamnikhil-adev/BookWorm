import Link from "next/link";

/** The worm, curled into a lowercase b. `pathLength={1}` lets the splash draw it. */
export function WormMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M11 7.5V19a6 6 0 1 0 6-6" pathLength={1} fill="none" stroke="rgb(var(--accent))" strokeWidth="5.4" strokeLinecap="round" />
      <circle cx="11" cy="7.6" r="1.35" fill="rgb(var(--accent-fg))" />
    </svg>
  );
}

export function LogoTile({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-[28%] bg-cloth ${className}`}>
      <WormMark className="h-[88%] w-[88%]" />
    </span>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`flex shrink-0 items-center gap-2.5 text-ink ${className}`}>
      <LogoTile />
      <span className="d4">BookWorm</span>
    </Link>
  );
}
