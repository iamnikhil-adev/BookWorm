"use client";
import { useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Syllabus } from "@/types";

interface SyllabusTreeProps {
  syllabus: Syllabus;
  activeTopicId?: string;
}

/** Subjects, units and topics as an outline. <details> gives folding and keyboard support for free. */
export function SyllabusTree({ syllabus, activeTopicId }: SyllabusTreeProps) {
  // Only each subject's first unit starts open, plus the unit holding the active topic.
  const [startOpen] = useState(
    () =>
      new Set(
        syllabus.subjects.flatMap((s) =>
          s.units
            .filter((u, i) => i === 0 || u.topics.some((t) => t.topic_id === activeTopicId))
            .map((u) => `${s.subject_id}-${u.unit_number}`),
        ),
      ),
  );

  return (
    <nav aria-label="Syllabus" className="flex flex-col gap-6">
      {syllabus.subjects.map((subject) => (
        <details key={subject.subject_id} open className="group/subject">
          <summary className="flex cursor-pointer list-none items-baseline justify-between gap-3 rounded-lg px-2 [&::-webkit-details-marker]:hidden">
            <span className="d4">{subject.name}</span>
            <ChevronRight size={15} className="shrink-0 translate-y-0.5 text-ink-3 transition-transform group-open/subject:rotate-90" />
          </summary>
          <div className="mt-2">
            {subject.units.map((unit) => {
              const key = `${subject.subject_id}-${unit.unit_number}`;
              return (
                <details key={key} open={startOpen.has(key)} className="group/unit">
                  <summary className="flex cursor-pointer list-none items-start gap-1.5 rounded-lg px-2 py-1.5 text-[13px] font-semibold leading-snug text-ink-2 hover:text-ink [&::-webkit-details-marker]:hidden">
                    <ChevronRight size={13} className="mt-[3px] shrink-0 text-ink-3 transition-transform group-open/unit:rotate-90" />
                    {unit.unit_number}. {unit.title}
                  </summary>
                  <ul className="mb-2 ml-5 flex flex-col gap-0.5">
                    {unit.topics.map((topic) => {
                      const active = topic.topic_id === activeTopicId;
                      return (
                        <li key={topic.topic_id}>
                          <Link
                            href={`/study/${topic.topic_id}`}
                            aria-current={active ? "page" : undefined}
                            className={`block rounded-[min(var(--r-ctl),12px)] px-3 py-1.5 text-sm leading-snug transition-colors ${
                              active ? "bg-primary font-medium text-primary-fg" : "text-ink-2 hover:bg-muted hover:text-ink"
                            }`}
                          >
                            {topic.name}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </details>
              );
            })}
          </div>
        </details>
      ))}
    </nav>
  );
}
