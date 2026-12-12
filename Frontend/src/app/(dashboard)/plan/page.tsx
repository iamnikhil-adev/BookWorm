"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ErrorState, IdleGenerateCard, LoadingPage, NoSyllabus, PageHeader } from "@/components/StateComponents";
import { LoadingSteps } from "@/components/LoadingSteps";
import { GoalsPanel } from "@/components/GoalsPanel";

interface PlanTopic {
  topic_id: string;
  topic_name: string;
  subject: string;
}

interface PlanDay {
  day_number: number;
  session_type: "learn" | "revision" | "mock_test" | "rest";
  topics: PlanTopic[];
  focus_note: string;
}

interface StudyPlan {
  study_plan_id: string;
  syllabus_id: string;
  exam_date: string;
  total_days: number;
  days: PlanDay[];
  _cached?: boolean;
}

interface SyllabusSummary {
  syllabus_id: string;
  university?: string | null;
  program?: string | null;
}

const SESSIONS: Record<PlanDay["session_type"], { label: string; dot: string }> = {
  learn: { label: "Learn", dot: "bg-primary text-primary-fg" },
  revision: { label: "Revise", dot: "bg-accent text-accent-fg" },
  mock_test: { label: "Mock test", dot: "bg-ink text-page" },
  rest: { label: "Rest", dot: "bg-muted text-ink-2" },
};

export default function PlanPage() {
  const [syllabus, setSyllabus] = useState<SyllabusSummary | null>(null);
  const [syllabusLoading, setSyllabusLoading] = useState(true);
  const [examDate, setExamDate] = useState("");
  const [plan, setPlan] = useState<StudyPlan | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | undefined>(undefined);

  // Load the user's most recent syllabus so we know what to plan against.
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/upload/latest");
        if (res.ok) {
          const data = await res.json();
          setSyllabus({
            syllabus_id: data.syllabus_id,
            university: data.university,
            program: data.program,
          });
        }
      } finally {
        setSyllabusLoading(false);
      }
    })();
  }, []);

  async function generatePlan(forceRegenerate = false) {
    if (!syllabus || !examDate) return;
    setStatus("loading");
    setErrorMessage(undefined);
    try {
      const res = await fetch("/api/plan/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          syllabus_id: syllabus.syllabus_id,
          exam_date: examDate,
          force_regenerate: forceRegenerate,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.detail ?? "Study plan generation failed.");
        setStatus("error");
        return;
      }
      setPlan(data);
      setStatus("idle");
    } catch {
      setErrorMessage("Could not reach the study plan service.");
      setStatus("error");
    }
  }

  const todayStr = new Date().toISOString().slice(0, 10);

  if (syllabusLoading) return <LoadingPage label="Loading your syllabus…" />;
  if (!syllabus) return <NoSyllabus message="Upload a syllabus PDF first, then come back to build a study plan." />;

  return (
    <main className="wrap !max-w-[960px]">
      <PageHeader title="Study plan" sub="Every topic in your syllabus, spread over the days you have left.">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor="exam-date" className="text-sm font-medium text-ink-2">Exam date</label>
            <input
              id="exam-date"
              type="date"
              min={todayStr}
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              className="field mt-1.5 h-11 py-0"
            />
          </div>
          {plan && (
            <Button onClick={() => generatePlan(true)} disabled={!examDate || status === "loading"}>
              <RefreshCw size={15} /> Regenerate
            </Button>
          )}
        </div>
      </PageHeader>

      <GoalsPanel syllabusId={syllabus.syllabus_id} />

      {status === "loading" && (
        <LoadingSteps
          currentStep="Building your day-by-day schedule"
          completedSteps={["Reading syllabus topics"]}
          estimatedSeconds={30}
        />
      )}

      {status === "error" && <ErrorState message={errorMessage} onRetry={() => generatePlan(true)} />}

      {status === "idle" && !plan && (
        <IdleGenerateCard
          label="Build my plan"
          title={examDate ? "Ready when you are." : "When’s the exam?"}
          description={
            examDate
              ? "BookWorm will lay out what to learn, revise and test on each day until then."
              : "Pick the date at the top of the page and BookWorm will work backwards from it."
          }
          estimatedTime="about 30 seconds"
          disabled={!examDate}
          onGenerate={() => generatePlan(false)}
        />
      )}

      {status === "idle" && plan && (
        <>
          <h2 className="d3">
            {plan.total_days} day{plan.total_days === 1 ? "" : "s"} until{" "}
            {new Date(`${plan.exam_date}T00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long" })}
          </h2>
          <ol className="relative mt-8 before:absolute before:bottom-6 before:left-[27px] before:top-6 before:w-0.5 before:bg-border">
            {plan.days.map((day) => {
              const session = SESSIONS[day.session_type];
              return (
                <li key={day.day_number} className="relative grid grid-cols-[56px_1fr] gap-x-5 pb-9 sm:gap-x-8">
                  <span className={`d4 nums flex h-14 w-14 items-center justify-center rounded-full ring-[6px] ring-page ${session.dot}`}>
                    <span className="sr-only">Day </span>{day.day_number}
                  </span>
                  <div className="pt-4">
                    <h3 className="text-[15px] font-semibold">{session.label}</h3>
                    {day.topics.length > 0 ? (
                      <ul className="mt-1.5">
                        {day.topics.map((t) => (
                          <li key={t.topic_id}>
                            <Link href={`/study/${t.topic_id}`} className="block py-1 text-[17px] leading-snug transition-colors hover:text-primary">
                              {t.topic_name} <span className="text-[15px] text-ink-3">in {t.subject}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-1.5 text-[15px] text-ink-2">No new topics. Revisit earlier material.</p>
                    )}
                    {day.focus_note && <p className="mt-2 max-w-[60ch] text-[15px] leading-relaxed text-ink-2">{day.focus_note}</p>}
                  </div>
                </li>
              );
            })}
          </ol>
        </>
      )}
    </main>
  );
}
