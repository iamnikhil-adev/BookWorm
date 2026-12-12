"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Syllabus, SyllabusSubject, SyllabusTopic } from "@/types";

/** One colour per unit branch, cycled. Tokens, so every palette and mode gets its own set. */
const BRANCH_COLORS = ["primary", "accent", "good", "warn", "ink-3"].map((t) => `rgb(var(--${t}))`);

const DIFFICULTY_DOT: Record<NonNullable<SyllabusTopic["difficulty_hint"]>, string> = {
  easy: "bg-good",
  medium: "bg-warn",
  hard: "bg-bad",
};

function topicKey(unitNumber: number, topicId: string) {
  return `${unitNumber}:${topicId}`;
}

function firstUnitKeys(subject: SyllabusSubject) {
  const first = subject.units[0];
  const units = new Set<number>(first ? [first.unit_number] : []);
  const topics = new Set<string>(first ? first.topics.map((t) => topicKey(first.unit_number, t.topic_id)) : []);
  return { units, topics };
}

function allKeys(subject: SyllabusSubject) {
  const units = new Set(subject.units.map((u) => u.unit_number));
  const topics = new Set(subject.units.flatMap((u) => u.topics.map((t) => topicKey(u.unit_number, t.topic_id))));
  return { units, topics };
}

/**
 * A left-to-right tree for one subject: subject → units → topics → subtopics.
 * Each unit is its own coloured branch. Click a unit to fold it, the chevron
 * to fold a topic's subtopics, or a topic/subtopic to open it in Study.
 */
export function TopicTree({ syllabus }: { syllabus: Syllabus }) {
  const [subjectIdx, setSubjectIdx] = useState(0);
  const subject = syllabus.subjects[Math.min(subjectIdx, syllabus.subjects.length - 1)];

  const initial = useMemo(() => firstUnitKeys(subject), [subject]);
  const [openUnits, setOpenUnits] = useState<Set<number>>(initial.units);
  const [openTopics, setOpenTopics] = useState<Set<string>>(initial.topics);

  const selectSubject = (i: number) => {
    setSubjectIdx(i);
    const keys = firstUnitKeys(syllabus.subjects[i]);
    setOpenUnits(keys.units);
    setOpenTopics(keys.topics);
  };

  const toggle = <T,>(set: Set<T>, value: T) => {
    const next = new Set(set);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    return next;
  };

  const expandAll = () => {
    const keys = allKeys(subject);
    setOpenUnits(keys.units);
    setOpenTopics(keys.topics);
  };
  const collapseAll = () => {
    setOpenUnits(new Set());
    setOpenTopics(new Set());
  };

  const topicCount = subject.units.reduce((a, u) => a + u.topics.length, 0);
  const subtopicCount = subject.units.reduce(
    (a, u) => a + u.topics.reduce((b, t) => b + (t.subtopics?.length ?? 0), 0),
    0,
  );

  return (
    <div className="flex flex-col gap-4">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        {syllabus.subjects.length > 1 && (
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Subjects">
            {syllabus.subjects.map((s, i) => (
              <button
                key={s.subject_id}
                role="tab"
                aria-selected={i === subjectIdx}
                onClick={() => selectSubject(i)}
                className={`h-10 rounded-ctl px-4 text-sm font-medium transition-colors ${
                  i === subjectIdx ? "bg-primary text-primary-fg" : "bg-muted text-ink-2 hover:text-ink"
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>
        )}
        <p className="text-sm text-ink-2">
          {subject.units.length} units, {topicCount} topics, {subtopicCount} subtopics
        </p>
        <div className="ml-auto flex gap-1.5">
          <Button size="sm" variant="ghost" onClick={expandAll}>
            <Plus size={15} /> Expand all
          </Button>
          <Button size="sm" variant="ghost" onClick={collapseAll}>
            <Minus size={15} /> Collapse all
          </Button>
        </div>
      </div>

      {/* Tree canvas */}
      <div className="overflow-x-auto rounded-sheet bg-muted/60 p-6 sm:p-8">
        <div className="tt-tree min-w-max">
          <div className="tt-row">
            <div className="tt-node tt-root">
              <span className="d4">{subject.name}</span>
              {subject.code && <span className="mt-1 block text-[13px] opacity-80">{subject.code}</span>}
            </div>

            {subject.units.length > 0 && (
              <ul className="tt-children">
                {subject.units.map((unit, ui) => {
                  const color = BRANCH_COLORS[ui % BRANCH_COLORS.length];
                  const unitOpen = openUnits.has(unit.unit_number);
                  return (
                    <li key={unit.unit_number} style={{ "--branch": color } as React.CSSProperties}>
                      <div className="tt-row">
                        <button
                          onClick={() => setOpenUnits((s) => toggle(s, unit.unit_number))}
                          aria-expanded={unitOpen}
                          className="tt-node tt-unit"
                        >
                          <span className="text-xs text-ink-3">
                            Unit {unit.unit_number}
                          </span>
                          <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                            {unit.title}
                            <ChevronRight
                              size={13}
                              className={`shrink-0 text-ink-3 transition-transform ${unitOpen ? "rotate-90" : ""}`}
                            />
                          </span>
                        </button>

                        {unitOpen && unit.topics.length > 0 && (
                          <ul className="tt-children">
                            {unit.topics.map((topic) => {
                              const key = topicKey(unit.unit_number, topic.topic_id);
                              const subs = topic.subtopics ?? [];
                              const topicOpen = openTopics.has(key);
                              return (
                                <li key={key}>
                                  <div className="tt-row">
                                    <div className="tt-node tt-topic">
                                      <Link
                                        href={`/study/${topic.topic_id}`}
                                        className="group flex min-w-0 flex-1 items-center gap-1.5 text-left"
                                        title="Open notes and MCQs"
                                      >
                                        {topic.difficulty_hint && (
                                          <span
                                            className={`h-2 w-2 shrink-0 rounded-full ${DIFFICULTY_DOT[topic.difficulty_hint]}`}
                                            title={`Difficulty: ${topic.difficulty_hint}`}
                                          />
                                        )}
                                        <span className="text-sm font-medium text-ink group-hover:text-primary">{topic.name}</span>
                                        {subs.length > 0 && (
                                          <span className="shrink-0 rounded-full nums bg-muted px-1.5 text-[11px] text-ink-2">
                                            {subs.length}
                                          </span>
                                        )}
                                      </Link>
                                      {subs.length > 0 && (
                                        <button
                                          onClick={() => setOpenTopics((s) => toggle(s, key))}
                                          aria-expanded={topicOpen}
                                          aria-label={topicOpen ? "Hide subtopics" : "Show subtopics"}
                                          title={topicOpen ? "Hide subtopics" : "Show subtopics"}
                                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink-3 hover:bg-muted hover:text-ink"
                                        >
                                          <ChevronRight size={13} className={`transition-transform ${topicOpen ? "rotate-90" : ""}`} />
                                        </button>
                                      )}
                                    </div>

                                    {topicOpen && subs.length > 0 && (
                                      <ul className="tt-children">
                                        {subs.map((sub, si) => (
                                          <li key={`${key}:${si}`}>
                                            <div className="tt-row">
                                              <Link href={`/study/${topic.topic_id}`} className="tt-node tt-leaf" title="Open notes and MCQs">{sub}</Link>
                                            </div>
                                          </li>
                                        ))}
                                      </ul>
                                    )}
                                  </div>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-ink-2">
        {Object.entries(DIFFICULTY_DOT).map(([level, dot]) => (
          <span key={level} className="flex items-center gap-2 capitalize">
            <span className={`h-2 w-2 rounded-full ${dot}`} /> {level}
          </span>
        ))}
        <span>Pick a topic to open its notes and quiz. The arrow folds its subtopics.</span>
      </div>
    </div>
  );
}
