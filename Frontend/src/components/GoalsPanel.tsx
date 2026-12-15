"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Pencil } from "lucide-react";
import type { DailyGoal, WeeklyGoal, RevisionItem } from "@/types";
import { getDailyGoal, updateDailyGoal, getWeeklyGoal, updateWeeklyGoal, getRevisionSchedule } from "@/lib/api";
import { shortDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { WormBar } from "@/components/Worm";

interface GoalsPanelProps {
  /** Scopes daily/weekly goals and the revision queue to one syllabus. Panel renders nothing until this is known. */
  syllabusId?: string;
}

/** Daily/weekly goal editors + spaced-repetition revision queue, for the Study Plan page. */
export function GoalsPanel({ syllabusId }: GoalsPanelProps) {
  const [daily, setDaily] = useState<DailyGoal | null>(null);
  const [weekly, setWeekly] = useState<WeeklyGoal | null>(null);
  const [revisions, setRevisions] = useState<RevisionItem[] | null>(null);

  useEffect(() => {
    if (!syllabusId) {
      setDaily(null);
      setWeekly(null);
      setRevisions(null);
      return;
    }
    getDailyGoal(syllabusId).then(setDaily).catch(() => setDaily(null));
    getWeeklyGoal(syllabusId).then(setWeekly).catch(() => setWeekly(null));
    getRevisionSchedule(syllabusId).then((r) => setRevisions(r.items)).catch(() => setRevisions(null));
  }, [syllabusId]);

  if (!syllabusId || (!daily && !weekly && !revisions)) return null; // best-effort, plan page works without this

  return (
    <div className="mb-12 grid gap-x-12 gap-y-8 border-y border-border py-8 md:grid-cols-2">
      {daily && (
        <Goal
          name="Today" unit="questions" max={200}
          done={daily.completed_questions} target={daily.target_questions}
          onSave={async (n) => {
            const g = await updateDailyGoal(syllabusId, n).catch(() => null);
            if (g) setDaily(g);
          }}
        />
      )}
      {weekly && (
        <Goal
          name="This week" unit="topics" max={50}
          done={weekly.completed_topics} target={weekly.target_topics}
          onSave={async (n) => {
            const g = await updateWeeklyGoal(syllabusId, n).catch(() => null);
            if (g) setWeekly(g);
          }}
        />
      )}
      {revisions && revisions.length > 0 && (
        <section className="md:col-span-2">
          <h2 className="d4">Due for revision</h2>
          <ul className="mt-2 divide-y divide-border">
            {revisions.map((r) => (
              <li key={r.topic_id}>
                <Link href={`/study/${r.topic_id}`} className="flex items-baseline justify-between gap-4 py-2.5 text-[15px] transition-colors hover:text-primary">
                  <span>{r.topic_name} <span className="text-ink-3">in {r.subject}</span></span>
                  <span className={`nums shrink-0 text-[13px] font-medium ${r.overdue ? "text-bad" : "text-ink-3"}`}>
                    {r.overdue ? "Overdue" : shortDate(r.next_review_date)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

interface GoalProps {
  name: string;
  unit: string;
  max: number;
  done: number;
  target: number;
  onSave: (target: number) => Promise<void>;
}

function Goal({ name, unit, max, done, target, onSave }: GoalProps) {
  const [draft, setDraft] = useState<string | null>(null); // null = not editing

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const n = Number(draft);
    if (!Number.isFinite(n) || n < 1) return;
    await onSave(Math.round(n));
    setDraft(null);
  };

  return (
    <section>
      <div className="flex min-h-11 items-center justify-between gap-4">
        <h2 className="d4">{name}</h2>
        {draft === null ? (
          <button
            type="button"
            onClick={() => setDraft(String(target))}
            aria-label={`Change goal: ${name}`}
            className="nums flex h-11 items-center gap-2 text-[15px] text-ink-2 hover:text-ink"
          >
            {done} of {target} {unit} <Pencil size={14} />
          </button>
        ) : (
          <form onSubmit={save} className="flex items-center gap-2">
            <input
              type="number" min={1} max={max} autoFocus
              aria-label={`${name}: ${unit}`}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="field h-11 w-24 py-0"
            />
            <span className="text-sm text-ink-2">{unit}</span>
            <Button size="sm">Save</Button>
          </form>
        )}
      </div>
      <WormBar className="mt-3" value={(done / Math.max(1, target)) * 100} label={`${name} goal`} />
    </section>
  );
}
