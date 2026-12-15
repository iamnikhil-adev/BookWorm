import { Logo, WormMark } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

/** Split screen for sign in and sign up: the cover on one side, Clerk's form on the other. */
export function AuthShell({ line, children }: { line: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <aside className="relative m-3 hidden overflow-hidden rounded-sheet bg-cloth p-12 text-cloth-fg lg:flex lg:flex-col lg:justify-end">
        <WormMark className="absolute -right-[12%] -top-[14%] h-[95%] w-auto" />
        <p className="d2 relative max-w-[12ch]">{line}</p>
      </aside>
      <main id="main-content" className="flex flex-col px-5 py-5 sm:px-8">
        <div className="flex items-center justify-between">
          <Logo />
          <ThemeToggle />
        </div>
        <div className="flex flex-1 items-center justify-center py-10">{children}</div>
      </main>
    </div>
  );
}
