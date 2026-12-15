"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

/**
 * Light/dark toggle. Renders a neutral placeholder until mounted so server and
 * client markup match (next-themes only knows the real theme after hydration).
 * Where the browser supports view transitions, the new mode opens as a circle
 * from the button.
 */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return <div className={`h-10 w-10 shrink-0 ${className}`} aria-hidden="true" />;
  }

  const isDark = resolvedTheme === "dark";

  const flip = (e: React.MouseEvent<HTMLButtonElement>) => {
    const from = isDark ? "dark" : "light";
    const to = isDark ? "light" : "dark";
    const root = document.documentElement;
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTheme(to);
      return;
    }
    const box = e.currentTarget.getBoundingClientRect();
    root.style.setProperty("--vx", `${box.left + box.width / 2}px`);
    root.style.setProperty("--vy", `${box.top + box.height / 2}px`);
    document.startViewTransition(() => {
      // next-themes applies the class in an effect, too late for the snapshot, so set it here as well.
      root.classList.remove(from);
      root.classList.add(to);
      setTheme(to);
    });
  };

  return (
    <button
      type="button"
      onClick={flip}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-ctl text-ink-2 transition-colors hover:bg-muted hover:text-ink ${className}`}
    >
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
