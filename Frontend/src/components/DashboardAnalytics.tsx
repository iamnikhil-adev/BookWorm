"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { DashboardAnalytics } from "@/types";
import { getDashboardAnalytics } from "@/lib/api";
import { shortDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/Skeleton";
import { WormBar } from "@/components/Worm";

interface DashboardAnalyticsPanelProps {
  /** Scopes streak/goals/weak-topics/revisions to one syllabus so a freshly-uploaded notebook doesn't show a previous syllabus's numbers. */
  syllabusId: string;
  /** Where the "Start" button goes when nothing is due or weak yet. */
  firstTopicId?: string;
}

/**
 * Client-fetched so it doesn't block the dashboard's server-rendered
 * syllabus content, and so a brand-new user (no attempts yet) just sees
 * empty-friendly zeros rather than the whole page failing.
 */
export function DashboardAnalyticsPanel({ syllabusId, firstTopicId }: DashboardAnalyticsPanelProps) {
  const [data, setData] = useState<DashboardAnalytics | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(false);
    getDashboardAnalytics(syllabusId)
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoaded(true));
  }, [syllabusId]);

  if (!loaded) return <Skeleton className="mb-14 h-[300px] w-full" />;
  if (!data) return null; // best-effort widget, dashboard works fine without it

  const { completed_questions: done, target_questions: target } = data.daily_goal;
  const left = Math.max(0, target - done);
  const next = data.upcoming_revisions[0] ?? data.weak_topics[0];
  const nextId = next?.topic_id ?? firstTopicId;
  const hasLists = data.weak_topics.length > 0 || data.upcoming_revisions.length > 0;

  return (
    <div className={`mb-14 grid gap-4 ${hasLists ? "xl:grid-cols-[7fr_5fr]" : ""}`}>
      <section aria-label="Today" className="flex flex-col justify-between gap-10 rounded-sheet bg-cloth p-6 text-cloth-fg sm:p-9">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <h2 className="d2 max-w-[14ch]">
            {left === 0 ? "Done for today." : `${left} question${left === 1 ? "" : "s"} to go today.`}
          </h2>
          {nextId && (
            <Button asChild variant="accent" size="lg">
              <Link href={`/study/${nextId}`}>
                {next ? `Revise ${next.topic_name.length > 22 ? "now" : next.topic_name}` : "Start studying"} <ArrowRight size={18} />
              </Link>
            </Button>
          )}
        </div>
        <div>
          <WormBar value={(done / Math.max(1, target)) * 100} label="Today's goal" tone="bg-accent" />
          <dl className="nums mt-6 flex flex-wrap gap-x-10 gap-y-3 text-[15px]">
            {[
              [`${done} of ${target}`, "answered today"],
              [String(data.streak_days), `day${data.streak_days === 1 ? "" : "s"} in a row`],
              [data.overall_accuracy !== null ? `${data.overall_accuracy}%` : "None yet", `correct across ${data.total_attempts}`],
            ].map(([value, label]) => (
              <div key={label} className="flex items-baseline gap-2">
                <dt className="order-2 opacity-80">{label}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {hasLists && (
        <section aria-label="What needs attention" className="rounded-sheet border border-border bg-surface p-6 sm:p-8">
          {data.upcoming_revisions.length > 0 && (
            <>
              <h3 className="d4">Due for revision</h3>
              <ul className="mt-2 divide-y divide-border">
                {data.upcoming_revisions.map((r) => (
                  <li key={r.topic_id}>
                    <Link href={`/study/${r.topic_id}`} className="flex items-center justify-between gap-4 py-2.5 text-[15px] transition-colors hover:text-primary">
                      <span className="truncate">{r.topic_name}</span>
                      <span className={`nums shrink-0 text-[13px] font-medium ${r.overdue ? "text-bad" : "text-ink-3"}`}>
                        {r.overdue ? "Overdue" : shortDate(r.next_review_date)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
          {data.weak_topics.length > 0 && (
            <>
              <div className={`flex items-baseline justify-between ${data.upcoming_revisions.length > 0 ? "mt-7" : ""}`}>
                <h3 className="d4">Weak spots</h3>
                <Link href="/progress" className="link text-[13px]">All progress</Link>
              </div>
              <ul className="mt-2 divide-y divide-border">
                {data.weak_topics.map((t) => (
                  <li key={t.topic_id}>
                    <Link href={`/study/${t.topic_id}`} className="flex items-center justify-between gap-4 py-2.5 text-[15px] transition-colors hover:text-primary">
                      <span className="truncate">{t.topic_name}</span>
                      <span className="nums shrink-0 text-[13px] font-medium text-warn">{Math.round(t.mastery_score)}%</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}
    </div>
  );
}
