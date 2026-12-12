"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import type { TopicMastery } from "@/types";
import { getProgress, getLatestSyllabus, APIError } from "@/lib/api";
import { EmptyState, ErrorState, LoadingPage, NoSyllabus, PageHeader } from "@/components/StateComponents";
import { WormBar } from "@/components/Worm";

function mastery(score: number): { label: string; bar: string; text: string } {
  if (score < 40) return { label: "Needs work", bar: "bg-bad", text: "text-bad" };
  if (score < 70) return { label: "Improving", bar: "bg-warn", text: "text-warn" };
  return { label: "Strong", bar: "bg-good", text: "text-good" };
}

export default function ProgressPage() {
  const [syllabusId, setSyllabusId] = useState<string | null>(null);
  const [syllabusLoading, setSyllabusLoading] = useState(true);
  const [topics, setTopics] = useState<TopicMastery[] | null>(null);
  const [overallAccuracy, setOverallAccuracy] = useState<number | null>(null);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Progress is scoped to the current syllabus, so load it first — this is
  // what keeps a freshly-uploaded notebook from showing mastery data left
  // over from a previous one.
  useEffect(() => {
    getLatestSyllabus()
      .then((s) => setSyllabusId(s.syllabus_id))
      .catch(() => setSyllabusId(null))
      .finally(() => setSyllabusLoading(false));
  }, []);

  useEffect(() => {
    if (!syllabusId) return;
    setTopics(null);
    setError(null);
    getProgress(syllabusId)
      .then((res) => {
        setTopics(res.topics);
        setOverallAccuracy(res.overall_accuracy);
        setTotalAttempts(res.total_attempts);
      })
      .catch((err) => setError(err instanceof APIError ? err.detail : "Could not load your progress."));
  }, [syllabusId]);

  // Group by subject for easier scanning.
  const bySubject = (topics ?? []).reduce<Record<string, TopicMastery[]>>((acc, t) => {
    (acc[t.subject] ??= []).push(t);
    return acc;
  }, {});

  if (syllabusLoading) return <LoadingPage label="Loading your syllabus…" />;
  if (!syllabusId) return <NoSyllabus message="Upload a syllabus PDF first, then come back to see your progress." />;
  if (!error && !topics) return <LoadingPage label="Loading your progress…" />;

  return (
    <main className="wrap !max-w-[960px]">
      <PageHeader title="Progress" sub="How well each topic has stuck, going by your quiz answers." />

      {error && <ErrorState message={error} onRetry={() => window.location.reload()} />}

      {!error && topics?.length === 0 && (
        <EmptyState message="No attempts yet" suggestion="Take a quiz on any topic and your progress will show up here." />
      )}

      {!error && topics && topics.length > 0 && (
        <>
          <section aria-label="Overall" className="mb-14 rounded-sheet bg-cloth p-7 text-cloth-fg sm:p-10">
            <p className="d2 max-w-[18ch]">
              {overallAccuracy !== null ? `You get ${overallAccuracy}% right.` : "No accuracy yet."}
            </p>
            <p className="mb-6 mt-4 text-[17px] opacity-85">
              That&apos;s over {totalAttempts} question{totalAttempts === 1 ? "" : "s"} in {topics.length} topic{topics.length === 1 ? "" : "s"}.
            </p>
            <WormBar value={overallAccuracy ?? 0} label="Overall accuracy" tone="bg-accent" />
          </section>

          {Object.entries(bySubject).map(([subject, subjectTopics]) => (
            <section key={subject} className="mb-12">
              <h2 className="d3">{subject}</h2>
              <ul className="mt-4 divide-y divide-border border-y border-border">
                {subjectTopics.map((t) => {
                  const m = mastery(t.mastery_score);
                  return (
                    <li key={t.topic_id}>
                      <Link
                        href={`/study/${t.topic_id}`}
                        className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-3 py-4 transition-colors hover:text-primary sm:grid-cols-[1fr_220px_110px]"
                      >
                        <span className="text-base font-medium">
                          {t.topic_name}
                          <span className="nums block text-sm font-normal text-ink-3">{t.correct_attempts} of {t.total_attempts} correct</span>
                        </span>
                        <WormBar
                          value={t.mastery_score}
                          label={`${t.topic_name} mastery`}
                          tone={m.bar}
                          className="order-last col-span-2 sm:order-none sm:col-span-1"
                        />
                        <span className={`nums text-right text-sm font-semibold ${m.text}`}>
                          {Math.round(t.mastery_score)}%
                          <span className="block font-medium">{m.label}</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </>
      )}
    </main>
  );
}
