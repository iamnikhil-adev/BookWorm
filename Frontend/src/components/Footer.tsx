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
        <ul aria-label="Contact Nikhil" className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <li>
            <a href="https://www.linkedin.com/in/nikhil-chandwani/" target="_blank" rel="noopener noreferrer" className="underline decoration-transparent underline-offset-4 transition-colors hover:decoration-accent">
              LinkedIn
            </a>
          </li>
          <li>
            <a href="https://www.instagram.com/i.am.nikhil._/" target="_blank" rel="noopener noreferrer" className="underline decoration-transparent underline-offset-4 transition-colors hover:decoration-accent">
              Instagram
            </a>
          </li>
          <li>
            <a href="mailto:chandwani.n.m@gmail.com" className="underline decoration-transparent underline-offset-4 transition-colors hover:decoration-accent">
              chandwani.n.m@gmail.com
            </a>
          </li>
        </ul>
        <p aria-hidden="true" className="mt-4 select-none whitespace-nowrap text-center font-display leading-none tracking-[-0.04em] text-cloth [font-size:calc(17.4vw*var(--d-scale))] [font-weight:var(--d-weight)]">
          BookWorm
        </p>
      </div>
    </footer>
  );
}
