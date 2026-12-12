import Link from "next/link";

const LINKS = [
  { label: "How it works", href: "/#how" },
  { label: "Sign in", href: "/sign-in" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];

export function Footer() {
  return (
    <footer className="overflow-hidden bg-night px-5 pt-14 text-night-fg sm:px-8">
      <div className="mx-auto max-w-[1300px]">
        <div className="flex flex-col justify-between gap-8 text-[15px] sm:flex-row">
          <p className="max-w-xs leading-relaxed opacity-80">
            Made for Indian engineering students who were handed a PDF and wished luck.
          </p>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-7 gap-y-3">
            {LINKS.map((l) => (
              <Link key={l.label} href={l.href} className="underline decoration-transparent underline-offset-4 transition-colors hover:decoration-accent">
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
        <p className="mt-10 text-sm opacity-80">
          © {new Date().getFullYear()} BookWorm. Designed and built by{" "}
          <a href="https://github.com/iamnikhil-adev" target="_blank" rel="noopener noreferrer" className="font-semibold underline decoration-accent underline-offset-4">
            Nikhil Chandwani
          </a>
        </p>
        <p aria-hidden="true" className="-mb-[0.22em] mt-4 select-none whitespace-nowrap text-center font-display leading-none tracking-[-0.04em] text-accent [font-size:calc(22vw*var(--d-scale)*0.9)] [font-weight:var(--d-weight)]">
          BookWorm
        </p>
      </div>
    </footer>
  );
}
