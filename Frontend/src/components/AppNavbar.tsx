"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { CalendarDays, FileUp, GitBranch, House, LibraryBig, TrendingUp } from "lucide-react";
import { Logo, LogoTile } from "@/components/Logo";
import { ProfileAvatar } from "@/components/ProfileBadge";
import { ThemeToggle } from "@/components/ThemeToggle";

const NAV_LINKS = [
  { href: "/dashboard", label: "Home", icon: House },
  { href: "/tree", label: "Tree", icon: GitBranch },
  { href: "/plan", label: "Plan", icon: CalendarDays },
  { href: "/progress", label: "Progress", icon: TrendingUp },
  { href: "/upload", label: "Upload", icon: FileUp },
  { href: "/reference", label: "Sources", icon: LibraryBig },
];

/** A rail down the left on desktop, a top bar plus bottom tabs on smaller screens. */
export function AppNavbar() {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || !!pathname?.startsWith(`${href}/`);

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[92px] flex-col items-center border-r border-border bg-surface py-5 lg:flex">
        <Link href="/" aria-label="BookWorm home" className="rounded-box">
          <LogoTile className="h-11 w-11" />
        </Link>
        <nav aria-label="Primary" className="mt-8 flex flex-1 flex-col gap-1.5">
          {NAV_LINKS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              className={`relative flex h-[62px] w-[72px] flex-col items-center justify-center gap-1.5 rounded-[min(var(--r-box),18px)] text-[12px] font-medium transition-colors ${
                isActive(href) ? "text-primary-fg" : "text-ink-2 hover:bg-muted hover:text-ink"
              }`}
            >
              {isActive(href) && (
                <motion.span
                  layoutId="rail-active"
                  className="absolute inset-0 rounded-[inherit] bg-primary"
                  transition={{ type: "spring", stiffness: 420, damping: 36 }}
                />
              )}
              <Icon size={20} className="relative" />
              <span className="relative">{label}</span>
            </Link>
          ))}
        </nav>
        <div className="flex flex-col items-center gap-3">
          <ThemeToggle />
          <ProfileAvatar />
        </div>
      </aside>

      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-border bg-surface px-4 lg:hidden">
        <Logo />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <ProfileAvatar />
        </div>
      </header>

      <nav aria-label="Primary" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-6 border-t border-border bg-surface px-1 pb-[env(safe-area-inset-bottom)] lg:hidden">
        {NAV_LINKS.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={isActive(href) ? "page" : undefined}
            className={`flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium ${isActive(href) ? "text-ink" : "text-ink-3"}`}
          >
            <span className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${isActive(href) ? "bg-primary text-primary-fg" : ""}`}>
              <Icon size={18} />
            </span>
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
}
