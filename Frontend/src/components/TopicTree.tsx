"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, Minus, Plus } from "lucide-react";
import type { Syllabus, SyllabusSubject, SyllabusTopic } from "@/types";

/** One colour per unit branch, cycled. Stroke colours read on both themes. */
const BRANCH_COLORS = ["#1E8467", "#D97706", "#E11D48", "#0284C7", "#7C3AED", "#0D9488"];

const DIFFICULTY_DOT: Record<NonNullable<SyllabusTopic["difficulty_hint"]>, string> = {
  easy: "bg-emerald-500",
  medium: "bg-amber-500",
  hard: "bg-rose-500",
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
      <div className="flex flex-wrap items-center gap-2">
        {syllabus.subjects.length > 1 && (
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Subjects">
            {syllabus.subjects.map((s, i) => (
              <button
                key={s.subject_id}
                role="tab"
                aria-selected={i === subjectIdx}
                onClick={() => selectSubject(i)}
                className={`rounded-full border px-3 py-1 text-[12px] font-medium transition-colors ${
                  i === subjectIdx
                    ? "border-brand-500 bg-brand-500 text-white"
                    : "border-border bg-surface text-ink-2 hover:border-brand-300 hover:text-brand-600"
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>
        )}
        <p className="text-[12px] text-ink-3">
          {subject.units.length} units · {topicCount} topics · {subtopicCount} subtopics
        </p>
        <div className="ml-auto flex gap-1.5">
          <button
            onClick={expandAll}
            className="flex items-center gap-1 rounded-md border border-border bg-surface px-2.5 py-1 text-[12px] font-medium text-ink-2 hover:border-brand-300 hover:text-brand-600"
          >
            <Plus size={12} /> Expand all
          </button>
          <button
            onClick={collapseAll}
            className="flex items-center gap-1 rounded-md border border-border bg-surface px-2.5 py-1 text-[12px] font-medium text-ink-2 hover:border-brand-300 hover:text-brand-600"
          >
            <Minus size={12} /> Collapse all
          </button>
        </div>
      </div>

      {/* Tree canvas */}
      <div className="overflow-x-auto rounded-xl border border-border bg-surface p-5">
        <div className="tt-tree min-w-max">
          <div className="tt-row">
            <div className="tt-node tt-root">
              <span className="font-display text-[15px] font-bold leading-tight">{subject.name}</span>
              {subject.code && <span className="mt-0.5 block text-[11px] opacity-80">{subject.code}</span>}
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
                          <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color }}>
                            Unit {unit.unit_number}
                          </span>
                          <span className="flex items-center gap-1 text-[13px] font-semibold text-ink">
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
                                            className={`h-1.5 w-1.5 shrink-0 rounded-full ${DIFFICULTY_DOT[topic.difficulty_hint]}`}
                                            title={`Difficulty: ${topic.difficulty_hint}`}
                                          />
                                        )}
                                        <span className="text-[12.5px] font-medium text-ink group-hover:text-brand-600">{topic.name}</span>
                                        {subs.length > 0 && (
                                          <span className="shrink-0 rounded-full bg-muted px-1.5 text-[10px] text-ink-3">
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
                                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-ink-3 hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-brand-500/10"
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
                                              <Link href={`/study/${topic.topic_id}`} className="tt-node tt-leaf hover:border-brand-300 hover:text-brand-600" title="Open notes and MCQs">{sub}</Link>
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

      <p className="flex flex-wrap items-center gap-3 text-[11px] text-ink-3">
        <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Easy</span>
        <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-amber-500" /> Medium</span>
        <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-rose-500" /> Hard</span>
        <span>· Click a topic or subtopic to open its notes and MCQs · Use the chevron to fold subtopics</span>
      </p>
    </div>
  );
}
