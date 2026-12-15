"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SyllabusSubject } from "@/types";

const CLOTH = ["bg-cloth text-cloth-fg", "bg-night text-night-fg", "bg-accent text-accent-fg", "bg-muted text-ink"];

/** Subjects as books on a shelf. Pick a spine and the book opens to its units and topics below. */
export function SubjectShelf({ subjects }: { subjects: SyllabusSubject[] }) {
  const [openId, setOpenId] = useState(subjects[0]?.subject_id);
  const reduce = useReducedMotion();
  const open = subjects.find((s) => s.subject_id === openId) ?? subjects[0];
  if (!open) return null;

  const topics = open.units.flatMap((u) => u.topics);
  const openIdx = subjects.indexOf(open);

  return (
    <div>
      <div role="tablist" aria-label="Subjects" className="flex items-end gap-1.5 overflow-x-auto border-b-[10px] border-night px-1 pt-6 sm:gap-2">
        {subjects.map((s, i) => {
          const isOpen = s.subject_id === open.subject_id;
          const count = s.units.reduce((a, u) => a + u.topics.length, 0);
          return (
            <motion.button
              key={s.subject_id}
              type="button"
              role="tab"
              id={`spine-${i}`}
              aria-selected={isOpen}
              aria-controls="open-book"
              onClick={() => setOpenId(s.subject_id)}
              whileHover={reduce || isOpen ? undefined : { y: -12 }}
              transition={{ type: "spring", stiffness: 380, damping: 26 }}
              // Thicker books have more topics; heights just vary so the row reads as a shelf.
              style={{ height: 232 + ((i * 37) % 5) * 12, flexBasis: 58 + Math.min(count, 40) }}
              className={`relative flex max-w-[150px] shrink-0 grow items-center justify-center rounded-t-[6px] px-2 py-5 focus-visible:z-10 ${CLOTH[i % CLOTH.length]}`}
            >
              <span className="d4 line-clamp-2 max-h-full text-left [writing-mode:vertical-rl]">{s.name}</span>
              <span className={`absolute inset-x-3 top-3 h-[3px] rounded-full bg-current transition-opacity ${isOpen ? "opacity-100" : "opacity-25"}`} />
            </motion.button>
          );
        })}
      </div>

      <motion.div
        key={open.subject_id}
        id="open-book"
        role="tabpanel"
        aria-labelledby={`spine-${openIdx}`}
        initial={reduce ? false : { opacity: 0.4, clipPath: "inset(0 0 60% 0)" }}
        animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-b-sheet bg-surface p-6 sm:p-9"
      >
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <h3 className="d3">{open.name}</h3>
            <p className="mt-2 text-[15px] text-ink-2">
              {[open.code, `${open.units.length} units`, `${topics.length} topics`].filter(Boolean).join(", ")}
            </p>
          </div>
          {topics[0] && (
            <Button asChild>
              <Link href={`/study/${topics[0].topic_id}`}>Start studying <ArrowRight size={16} /></Link>
            </Button>
          )}
        </div>
        <div className="mt-8 gap-x-12 md:columns-2">
          {open.units.map((u) => (
            <section key={u.unit_number} className="mb-8 break-inside-avoid">
              <h4 className="border-b border-border pb-2 text-[15px] font-semibold">
                Unit {u.unit_number}: {u.title}
              </h4>
              <ul className="mt-2">
                {u.topics.map((t) => (
                  <li key={t.topic_id}>
                    <Link
                      href={`/study/${t.topic_id}`}
                      className="group flex items-center justify-between gap-3 py-1.5 text-[15px] text-ink-2 transition-colors hover:text-ink"
                    >
                      {t.name}
                      <ArrowRight size={14} className="shrink-0 -translate-x-2 text-primary opacity-0 transition duration-200 ease-out group-hover:translate-x-0 group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
