"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionStyle, type MotionValue } from "framer-motion";
import css from "./BookLoaders.module.css";

const worm = { fill: "none", stroke: "rgb(var(--accent))", strokeLinecap: "round" } as const;
const eye = "rgb(var(--accent-fg))";
const frame = { viewBox: "0 0 320 230", width: 320, height: 230, className: "h-auto w-full max-w-[320px]" };

// In from the left, back and forth across the page, and out again.
const BITE_PATH = "M-30 56 H190 a22 22 0 0 1 0 44 H130 a22 22 0 0 0 0 44 H190 a22 22 0 0 1 0 44 H-150";

// Overlapping circles in the background colour, so the tunnel gets a bitten edge.
const BITES = Array.from({ length: 41 }, (_, i) => i * 1.9);

function Bite({ at, t }: { at: number; t: MotionValue<number> }) {
  const opacity = useTransform(t, (now) => (((now - 0.04) / 0.9) * 100 >= at ? 1 : 0));
  return (
    <g style={{ offsetPath: `path("${BITE_PATH}")`, offsetDistance: `${at}%` }}>
      <motion.circle r="17.5" fill="rgb(var(--cloth))" style={{ opacity }} />
    </g>
  );
}

function Munch() {
  const reduce = useReducedMotion();
  // One clock drives the worm, the bites and the page, so they cannot drift apart.
  const t = useMotionValue(0.3);
  useEffect(() => {
    if (reduce) return;
    const run = animate(t, [0, 1], { duration: 5.6, ease: "linear", repeat: Infinity });
    return () => run.stop();
  }, [reduce, t]);
  const crawl = useTransform(t, [0.04, 0.94], [13, -87]);
  const eyeAt = useTransform(t, [0.04, 0.94], ["0%", "100%"]);
  const y = useTransform(t, [0, 0.06, 0.88, 0.97], [-26, 0, 0, 40]);
  const rotate = useTransform(t, [0, 0.06, 0.88, 0.97], [-2, 0, 0, 5]);
  const opacity = useTransform(t, [0, 0.06, 0.88, 0.97], [0, 1, 1, 0]);
  return (
    <svg {...frame} className={`${frame.className} ${css.fade}`}>
      <motion.g style={{ y, rotate, opacity }}>
        <rect x="82" y="14" width="156" height="204" rx="10" fill="rgb(var(--surface))" />
        <rect x="104" y="26" width="74" height="9" rx="4.5" fill="rgb(var(--ink))" />
        {[56, 71, 86, 101, 116, 131, 146, 161, 176, 191].map((line, i) => (
          <rect key={line} x="104" y={line - 3} width={[112, 98, 108, 70][i % 4]} height="5" rx="2.5" fill="rgb(var(--ink-3) / 0.5)" />
        ))}
        {BITES.map((at) => <Bite key={at} at={at} t={t} />)}
      </motion.g>
      <motion.path style={{ strokeDashoffset: crawl }} strokeDasharray="13 300" d={BITE_PATH} pathLength={100} {...worm} strokeWidth="22" />
      <motion.g style={{ "--at": eyeAt } as MotionStyle}>
        <circle className={css.rider} style={{ offsetPath: `path("${BITE_PATH}")` }} cx="2" cy="-4" r="2.6" fill={eye} />
      </motion.g>
    </svg>
  );
}

function Flip() {
  return (
    <div className={css.stage}>
      <svg viewBox="0 0 320 230" className={css.reader}>
        <path d="M160 150 V64" {...worm} strokeWidth="38" />
        <circle cx="151" cy="66" r="4" fill={eye} />
        <circle cx="169" cy="66" r="4" fill={eye} />
        <path d="M155 76 q5 5 10 0" fill="none" stroke={eye} strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      <div className={css.book}>
        <span className={css.cover} />
        <span className={css.half}><span className={css.lines} /></span>
        <span className={css.half}><span className={css.lines} /></span>
        {[0, 1, 2].map((i) => <span key={i} className={css.leaf}><span className={css.lines} /></span>)}
      </div>
    </div>
  );
}

const SPINES = [
  [44, "primary"], [30, "surface"], [52, "muted"], [36, "night"], [46, "surface"], [34, "primary"], [56, "muted"], [62, "surface"],
] as const; // widths add up to 360, the distance the shelf slides before it repeats
const FLAT = "M-58 0 C-24 0 24 0 58 0";
const ARCH = "M-30 0 C-46 -84 46 -84 30 0";

function Inch() {
  // Feet stay put on the shelf: each half step contracts by exactly what the shelf slides in that time.
  const step = { duration: 1.4, ease: "linear", repeat: Infinity } as const;
  return (
    <svg {...frame} className={`${frame.className} ${css.fade}`}>
      <g className={css.shelf}>
        {[0, 360].map((start) => {
          let x = start;
          return SPINES.map(([w, tone], i) => {
            const left = x;
            x += w;
            return (
              <g key={`${start}-${i}`}>
                <rect x={left + 1} y="140" width={w - 2} height="104" rx="4" fill={`rgb(var(--${tone}))`} />
                <rect x={left + 7} y="154" width={w - 14} height="3" rx="1.5" fill="rgb(var(--ink-3) / 0.55)" />
              </g>
            );
          });
        })}
      </g>
      <g transform="translate(160 128)">
        <motion.path initial={{ d: FLAT }} animate={{ d: [FLAT, ARCH, FLAT] }} transition={step} {...worm} strokeWidth="24" />
        <motion.circle cy={-4} r="3" fill={eye} initial={{ cx: 61 }} animate={{ cx: [61, 32, 61] }} transition={step} />
      </g>
    </svg>
  );
}

const SLABS = [
  { x: 84, w: 156, tone: "primary", band: "primary-fg" },
  { x: 100, w: 132, tone: "surface", band: "ink-3" },
  { x: 90, w: 146, tone: "night", band: "night-fg" },
  { x: 106, w: 116, tone: "muted", band: "ink-3" },
];

function Stack() {
  return (
    <svg {...frame}>
      <g className={css.pile}>
        {SLABS.map((b, i) => (
          <g key={b.x} className={css.slab}>
            <rect x={b.x} y={190 - i * 30} width={b.w} height="28" rx="6" fill={`rgb(var(--${b.tone}))`} />
            <rect x={b.x + 14} y={190 - i * 30} width="5" height="28" fill={`rgb(var(--${b.band}) / 0.45)`} />
            <rect x={b.x + 34} y={202 - i * 30} width={b.w * 0.4} height="4" rx="2" fill={`rgb(var(--${b.band}) / 0.45)`} />
          </g>
        ))}
        <g className={css.hopper}>
          <path d="M126 209 H162 Q180 209 180 191 V182" {...worm} strokeWidth="19" />
          <circle cx="183" cy="180" r="2.8" fill={eye} />
        </g>
      </g>
    </svg>
  );
}

// How long each scene stays: whole loops, so none is cut off halfway.
const SCENES = [
  { Scene: Munch, ms: 5600 },
  { Scene: Flip, ms: 4800 },
  { Scene: Inch, ms: 5600 },
  { Scene: Stack, ms: 6000 },
];

/** The four bookworm scenes, one after another, starting over for as long as it is shown. Decorative. */
export function BookLoader() {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const { Scene, ms } = SCENES[index];
  useEffect(() => {
    if (reduce) return;
    const next = setTimeout(() => setIndex((index + 1) % SCENES.length), ms);
    return () => clearTimeout(next);
  }, [index, ms, reduce]);
  return (
    <div aria-hidden="true" className="flex h-[230px] w-full items-center justify-center overflow-hidden">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={index} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="flex w-full justify-center">
          <Scene />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
