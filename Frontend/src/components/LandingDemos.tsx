"use client";

import { useState } from "react";
import { Check, ChevronRight, X } from "lucide-react";
import { Marker } from "./LandingMotion";

const UNITS = [
  { title: "Linear structures", topics: ["Stacks and queues", "Linked lists", "Hash tables"] },
  { title: "Trees", topics: ["Binary search trees", "AVL rotations", "B+ trees"] },
  { title: "Graphs", topics: ["Traversals", "Shortest paths", "Spanning trees"] },
];

export function TreeDemo() {
  const [open, setOpen] = useState(1);
  return (
    <div className="overflow-x-auto py-2 max-sm:-mx-6 max-sm:px-6">
      <div className="tt-tree min-w-max" style={{ "--branch": "rgb(var(--accent))" } as React.CSSProperties}>
        <div className="tt-row">
          <div className="tt-node bg-accent px-4 py-3 text-accent-fg"><span className="d4">Data Structures</span></div>
          <ul className="tt-children">
            {UNITS.map((u, i) => (
              <li key={u.title}>
                <div className="tt-row">
                  <button type="button" onClick={() => setOpen(i)} aria-expanded={open === i} className="tt-node tt-unit !flex-row items-center gap-2 text-sm font-semibold text-ink">
                    {u.title}
                    <ChevronRight size={14} className={`transition-transform ${open === i ? "rotate-90" : ""}`} />
                  </button>
                  {open === i && (
                    <ul className="tt-children">
                      {u.topics.map((t) => (
                        <li key={t}><span className="tt-node tt-topic !px-3 !py-1.5 text-sm text-ink">{t}</span></li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export function NotesDemo() {
  return (
    <div className="grid gap-6 rounded-box bg-surface p-6 text-ink shadow-lift sm:grid-cols-[1fr_11rem] sm:p-8">
      <div>
        <h4 className="d4">AVL rotations</h4>
        <p className="mt-3 leading-relaxed text-ink-2">
          An AVL tree stays balanced by checking one number at every node: <Marker>the balance factor</Marker>, the
          height of the left subtree minus the height of the right. When an insert pushes it outside{" "}
          <Marker delay={0.25}>−1, 0 or +1</Marker>, the tree rotates to fix it.
        </p>
        <code className="mt-5 block rounded-[min(var(--r-ctl),14px)] bg-muted px-4 py-3 font-mono text-[13px]">BF(n) = h(left) − h(right)</code>
      </div>
      <ul className="space-y-3 border-t border-border pt-5 text-[13px] leading-snug text-ink-2 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
        <li>Four cases: LL, RR, LR, RL.</li>
        <li>One insert needs at most one fix, single or double.</li>
        <li>Search stays O(log n).</li>
      </ul>
    </div>
  );
}

const OPTIONS = ["Single right", "Single left", "Left, then right", "Right, then left"];
const ANSWER = 2;

export function QuizDemo() {
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <div className="rounded-box bg-surface p-6 text-ink shadow-lift sm:p-8">
      <p className="text-lg font-medium leading-snug">
        A node has a balance factor of +2 and its left child has −1. Which rotation fixes it?
      </p>
      <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
        {OPTIONS.map((o, i) => {
          const done = picked !== null;
          const style = !done
            ? "border-border hover:border-ink"
            : i === ANSWER
              ? "border-good bg-good/10 text-good"
              : i === picked
                ? "border-bad bg-bad/10 text-bad"
                : "border-border text-ink-3";
          return (
            <button
              key={o}
              type="button"
              onClick={() => setPicked(i)}
              disabled={done}
              className={`flex min-h-12 items-center justify-between gap-3 rounded-[min(var(--r-ctl),14px)] border px-4 py-3 text-left text-[15px] font-medium transition-colors ${style}`}
            >
              {o}
              {done && i === ANSWER && <Check size={16} />}
              {done && i === picked && i !== ANSWER && <X size={16} />}
            </button>
          );
        })}
      </div>
      <p className="mt-4 min-h-[3rem] text-sm leading-relaxed text-ink-2" aria-live="polite">
        {picked === null
          ? "Go on, this one works."
          : `${picked === ANSWER ? "Right." : "Not quite."} The extra height is in the left child's right subtree, so it takes two rotations: left on the child, then right on the node.`}
      </p>
      {picked !== null && (
        <button type="button" onClick={() => setPicked(null)} className="link text-sm">Try it again</button>
      )}
    </div>
  );
}

type Session = "learn" | "revision" | "mock";

/** Example schedule: revise every fourth day, sit a mock on the last. */
export function demoSchedule(days: number): Session[] {
  return Array.from({ length: days }, (_, i) => (i === days - 1 ? "mock" : (i + 1) % 4 === 0 ? "revision" : "learn"));
}

const SESSION: Record<Session, { label: string; style: string }> = {
  learn: { label: "Learn", style: "bg-surface text-ink" },
  revision: { label: "Revise", style: "bg-primary text-primary-fg" },
  mock: { label: "Mock", style: "bg-accent text-accent-fg" },
};

export function PlanDemo() {
  const [days, setDays] = useState(14);
  return (
    <div className="text-ink">
      <label htmlFor="demo-days" className="flex items-baseline justify-between text-[15px] font-medium">
        Days until your exam <output className="d3 nums">{days}</output>
      </label>
      <input
        id="demo-days"
        type="range"
        min={5}
        max={21}
        value={days}
        onChange={(e) => setDays(Number(e.target.value))}
        className="mt-3 h-2 w-full cursor-pointer accent-[rgb(var(--primary))]"
      />
      <ol className="mt-6 grid grid-cols-4 gap-2 sm:grid-cols-7">
        {demoSchedule(days).map((s, i) => (
          <li key={i} className={`flex aspect-square flex-col justify-between rounded-[min(var(--r-box),12px)] p-2 text-xs font-medium transition-colors ${SESSION[s].style}`}>
            <span className="nums opacity-75">{i + 1}</span>
            {SESSION[s].label}
          </li>
        ))}
      </ol>
    </div>
  );
}
