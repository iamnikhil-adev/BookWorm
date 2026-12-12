"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion, useMotionTemplate, useScroll, useTransform } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Magnetic } from "@/components/LandingMotion";

/** A bite that opens onto the accent as it scrolls into view. */
export function CTA() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.9", "center 0.55"] });
  const size = useTransform(scrollYProgress, [0, 1], [12, 90]);
  const clipPath = useMotionTemplate`circle(${size}% at 50% 60%)`;

  return (
    <section ref={ref} className="px-3 py-16 sm:px-5 sm:py-24">
      <motion.div
        style={{ clipPath }}
        className="mx-auto flex min-h-[560px] motion-reduce:![clip-path:none] max-w-[1360px] flex-col items-center justify-center rounded-sheet bg-accent px-6 py-20 text-center text-accent-fg"
      >
        <h2 className="d1 max-w-[9ch]">Start with unit one.</h2>
        <p className="mt-7 max-w-md text-lg leading-relaxed opacity-85">
          Go from “I don’t know where to start” to a full study plan in minutes.
        </p>
        <div className="mt-9">
          <Magnetic>
            <Button asChild size="lg" className="bg-accent-fg text-accent hover:bg-page hover:text-ink">
              <Link href="/upload">Upload your syllabus <ArrowRight size={18} /></Link>
            </Button>
          </Magnetic>
        </div>
      </motion.div>
    </section>
  );
}
