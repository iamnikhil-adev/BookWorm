"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

/** Sits flat at the top, tucks away on the way down, and returns as a floating bar on the way up. */
export function Navbar() {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [floating, setFloating] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setFloating(y > 40);
    setHidden(y > 400 && y > prev);
  });

  return (
    <motion.nav
      aria-label="Main"
      animate={{ y: hidden ? "-120%" : "0%" }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      onFocus={() => setHidden(false)}
      className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5"
    >
      <div
        className={`mx-auto flex max-w-[1360px] items-center justify-between gap-3 rounded-[min(var(--r-ctl),28px)] px-3 py-2 transition-[background-color,box-shadow] duration-300 ${
          floating ? `bg-surface ${hidden ? "" : "shadow-lift"}` : ""
        }`}
      >
        <Logo />
        <div className="flex items-center gap-1 sm:gap-2">
          <Link href="/#how" className="hidden rounded-ctl px-4 py-2 text-sm font-medium text-ink-2 transition-colors hover:text-ink md:block">
            How it works
          </Link>
          <ThemeToggle />
          <Button asChild variant="ghost" size="sm" className="hidden xs:inline-flex">
            <Link href="/sign-in">Sign in</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/sign-up">Get started</Link>
          </Button>
        </div>
      </div>
    </motion.nav>
  );
}
