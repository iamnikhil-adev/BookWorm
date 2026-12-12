"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { NotesDemo, PlanDemo, QuizDemo, TreeDemo } from "./LandingDemos";

const PANELS = [
  {
    title: "First it maps the whole thing.",
    body: "Every subject, unit, topic and subtopic in the PDF becomes a branch you can open. Nothing on the paper gets missed.",
    demo: TreeDemo,
    style: "bg-cloth text-cloth-fg",
  },
  {
    title: "Then it writes the notes.",
    body: "Sections, formulas and key points for each topic. Add your textbook and the notes draw on that too.",
    demo: NotesDemo,
    style: "bg-muted text-ink",
  },
  {
    title: "It asks the questions back.",
    body: "Ten questions a topic, easy to hard, each with an explanation. What you get wrong comes back for revision.",
    demo: QuizDemo,
    style: "bg-night text-night-fg",
  },
  {
    title: "And it plans the days you have left.",
    body: "Give it your exam date. It spreads the topics out, leaves room to revise and fits in mock tests.",
    demo: PlanDemo,
    style: "bg-muted text-ink",
  },
];

function Panel({ panel, index, progress }: { panel: (typeof PANELS)[number]; index: number; progress: MotionValue<number> }) {
  const reduce = useReducedMotion();
  const covered = PANELS.length - 1 - index;
  const scale = useTransform(progress, [index / PANELS.length, 1], [1, reduce ? 1 : 1 - covered * 0.035]);
  const Demo = panel.demo;
  return (
    <motion.article
      style={{ scale, top: `calc(5rem + ${index * 18}px)` }}
      className={`grid origin-top items-center gap-8 rounded-sheet p-6 sm:p-10 lg:sticky lg:mb-[18vh] lg:h-[min(680px,calc(100vh-9rem))] lg:grid-cols-[5fr_7fr] lg:gap-14 lg:p-14 lg:last:mb-0 ${panel.style}`}
    >
      <div>
        <h3 className="d2">{panel.title}</h3>
        <p className="mt-5 max-w-sm text-[17px] leading-relaxed opacity-85">{panel.body}</p>
      </div>
      <div className="min-w-0"><Demo /></div>
    </motion.article>
  );
}

/** Panels that pile up like sheets of paper as you scroll. Each demo is live. */
export function Stack() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return (
    <section id="how" className="scroll-mt-20 px-3 sm:px-5">
      <h2 className="sr-only">How BookWorm works</h2>
      <div ref={ref} className="relative mx-auto flex max-w-[1360px] flex-col gap-4 lg:block">
        {PANELS.map((p, i) => <Panel key={p.title} panel={p} index={i} progress={scrollYProgress} />)}
      </div>
    </section>
  );
}
