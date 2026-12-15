"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { animate, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Worm } from "@/components/Worm";
import { Magnetic } from "@/components/LandingMotion";

// The worm's route in the sheet's own 520 x 640 space. The bites sit on it, so
// the worm shows through them on its way past.
const ROUTE = "M 820 -60 C 660 -40 500 60 384 150 S 60 220 122 352 S 372 430 372 520 S 180 720 -40 690 S -420 560 -700 660";
const BITES = [
  { x: "73.8%", y: "23.4%", r: "min(52px, 10vw)" },
  { x: "23.5%", y: "55%", r: "min(46px, 9vw)" },
  { x: "71.5%", y: "81.2%", r: "min(58px, 11vw)" },
];
const MASK = BITES.map((b) => `radial-gradient(circle ${b.r} at ${b.x} ${b.y}, transparent 98%, #000 100%)`).join(",");

const SYLLABUS = [
  { unit: "Unit I. Linear structures", lines: ["Arrays, stacks, queues and their applications;", "singly, doubly and circular linked lists;", "hashing, collision resolution."] },
  { unit: "Unit II. Trees", lines: ["Binary trees, traversals, threaded trees;", "binary search trees; AVL trees and rotations;", "B and B+ trees, red-black trees, heaps."] },
  { unit: "Unit III. Graphs", lines: ["Representation; breadth and depth first search;", "Dijkstra, Floyd-Warshall, Prim, Kruskal;", "topological sort, articulation points."] },
  { unit: "Unit IV. Files and sorting", lines: ["Sequential, indexed and direct files;", "external sorting, merge strategies."] },
];

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });

  // Crawls in on load, then the scroll takes over.
  const intro = useMotionValue(0);
  const scrub = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  const progress = useTransform([intro, scrub], ([a, b]: number[]) => a + b * 0.55);
  useEffect(() => {
    if (reduce) {
      intro.set(0.42);
      return;
    }
    const firstVisit = document.documentElement.dataset.splash !== "off";
    const run = animate(intro, 0.42, { duration: 2.6, delay: firstVisit ? 1.5 : 0.2, ease: [0.4, 0, 0.2, 1] });
    return () => run.stop();
  }, [intro, reduce]);

  const rx = useSpring(useMotionValue(0), { stiffness: 120, damping: 18 });
  const ry = useSpring(useMotionValue(0), { stiffness: 120, damping: 18 });
  const lift = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -90]);

  return (
    <section
      ref={ref}
      className="relative overflow-clip px-5 pb-20 pt-32 sm:px-8 lg:flex lg:min-h-[min(100vh,960px)] lg:items-center lg:pb-16"
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        ry.set((e.clientX / window.innerWidth - 0.5) * 9);
        rx.set((0.5 - e.clientY / window.innerHeight) * 7);
      }}
    >
      <div className="mx-auto grid w-full max-w-[1300px] items-center gap-16 lg:grid-cols-[6fr_5fr] lg:gap-10">
        <div className="relative z-10">
          <h1 className="d1 max-w-[12ch]">Feed it your syllabus.</h1>
          <p className="mt-7 max-w-[30rem] text-lg leading-relaxed text-ink-2 sm:text-xl">
            BookWorm reads the PDF your university gave you and turns it into a topic tree, notes, quizzes and a
            day-by-day plan up to your exam.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Magnetic>
              <Button asChild size="lg">
                <Link href="/upload">Upload your syllabus <ArrowRight size={18} /></Link>
              </Button>
            </Magnetic>
            <Button asChild size="lg" variant="ghost">
              <a href="#how">See how it works <ArrowDown size={17} /></a>
            </Button>
          </div>
          <p className="mt-6 text-sm text-ink-3">Free, no card. Works for any Indian university.</p>
        </div>

        <motion.div style={{ y: lift, perspective: 1100 }} className="relative mx-auto w-full max-w-[500px] lg:mr-0" aria-hidden="true">
          {/* The shadow and the paper behind the bites sit under the worm, the printed page over it. */}
          <motion.div style={{ rotateX: rx, rotateY: ry, rotate: 3 }} className="absolute inset-0 rounded-[6px] bg-muted shadow-float" />
          <Worm d={ROUTE} viewBox="0 0 520 640" progress={progress} length={330} girth={46} className="absolute inset-0 h-full w-full" />
          <motion.div style={{ rotateX: rx, rotateY: ry, rotate: 3 }} className="relative">
            <div
              className="aspect-[520/640] overflow-hidden rounded-[6px] bg-surface px-[9%] py-[10%] text-ink"
              style={{ maskImage: MASK, WebkitMaskImage: MASK, maskComposite: "intersect", WebkitMaskComposite: "source-in" }}
            >
              <p className="d4 whitespace-nowrap text-center max-sm:!text-base">Data Structures and Algorithms</p>
              <p className="mt-1 text-center text-[11px] text-ink-2">Second year, semester III. Credits: 4</p>
              <div className="mt-6 space-y-4 text-[11px] leading-[1.5] text-ink-2 sm:text-[13px]">
                {SYLLABUS.map((s) => (
                  <div key={s.unit}>
                    <p className="font-semibold text-ink">{s.unit}</p>
                    {s.lines.map((l) => <p key={l}>{l}</p>)}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
