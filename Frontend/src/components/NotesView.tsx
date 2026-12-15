"use client";
import { useState } from "react";
import { RefreshCw } from "lucide-react";
import type { Note, NotesState } from "@/types";
import { generateNotes, deleteNotes, APIError } from "@/lib/api";
import { LoadingSteps } from "@/components/LoadingSteps";
import { EmptyState, ErrorState, StaleWarning, FormulaBlock, IdleGenerateCard } from "@/components/StateComponents";
import { Button } from "@/components/ui/button";

const REAL_STEPS = [
  "Sending to BookWorm…",
  "Structuring sections…",
  "Generating key points and formulas…",
  "Validating output…",
];

interface NotesViewProps {
  topicId: string;
  topicName: string;
  subject: string;
  unitTitle: string;
  syllabusContext: string[];
  syllabusId?: string;
}

export function NotesView({
  topicId,
  topicName,
  subject,
  unitTitle,
  syllabusContext,
  syllabusId,
}: NotesViewProps) {
  const [status, setStatus] = useState<NotesState>("idle");
  const [data, setData] = useState<Note | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [wasCached, setWasCached] = useState(false);
  const [currentStep, setCurrentStep] = useState("");
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);

  // ── Generation ─────────────────────────────────────────────────────────────

  const generate = async (forceRegenerate = false) => {
    setStatus(forceRegenerate ? "regenerating" : "loading");
    setCompletedSteps([]);
    setError(null);

    const steps = REAL_STEPS;
    // Animate steps while waiting for the API (it takes 10–25 s)
    let stepIdx = 0;
    setCurrentStep(steps[0]);

    const ticker = setInterval(() => {
      stepIdx = Math.min(stepIdx + 1, steps.length - 1);
      setCompletedSteps(steps.slice(0, stepIdx));
      setCurrentStep(steps[stepIdx]);
    }, 4000);

    try {
      const result = await generateNotes({
        topic_id: topicId,
        topic_name: topicName,
        subject,
        unit_title: unitTitle,
        syllabus_context: syllabusContext,
        syllabus_id: syllabusId,
        force_regenerate: forceRegenerate,
      });

      clearInterval(ticker);
      setWasCached(result._cached ?? false);
      setData(result);
      setStatus("success");
    } catch (err) {
      clearInterval(ticker);
      const msg =
        err instanceof APIError
          ? err.detail
          : err instanceof Error
          ? err.message
          : "Notes generation failed.";
      setError(msg);
      setStatus("error");
    }
  };

  const handleRegenerate = async () => {
    // Delete cache first, then regenerate
    if (syllabusId) { try { await deleteNotes(topicId, syllabusId); } catch { /* ignore if not cached */ } }
    await generate(true);
  };

  // ── Render states ──────────────────────────────────────────────────────────

  if (status === "idle") {
    return (
      <IdleGenerateCard
        label="Generate notes"
        title="Make the notes."
        description={`Sections, formulas and key points for ${topicName}, written from your syllabus.`}
        estimatedTime="20 to 30 seconds"
        onGenerate={() => generate()}
      />
    );
  }

  if (status === "loading" || status === "regenerating") {
    return (
      <LoadingSteps
        currentStep={currentStep}
        completedSteps={completedSteps}
        estimatedSeconds={25}
      />
    );
  }

  if (status === "error") {
    return <ErrorState message={error ?? undefined} onRetry={() => generate()} />;
  }

  if (status === "empty" || !data) {
    return (
      <EmptyState
        message="This topic has limited content in your syllabus."
        suggestion="Try a neighbouring topic, or generate the quiz for more practice."
      />
    );
  }

  // ── Success ────────────────────────────────────────────────────────────────

  const made = new Date(data.generated_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

  return (
    <div className="max-w-[1080px]">
      {status === "stale" && <StaleWarning onRegenerate={handleRegenerate} />}

      <div className="mb-10 flex flex-wrap items-center justify-between gap-3 text-sm text-ink-2">
        <p>{wasCached ? `Saved copy from ${made}` : `Freshly made, ${made}`}</p>
        <Button size="sm" variant="ghost" onClick={handleRegenerate}>
          <RefreshCw size={14} /> Regenerate
        </Button>
      </div>

      {/* The text runs down one column; key points sit in the margin, like handwritten notes. */}
      {data.sections.map((section, i) => (
        <section key={i} className="mb-14 grid gap-x-14 gap-y-6 xl:grid-cols-[minmax(0,66ch)_1fr]">
          <div>
            <h2 className="d3">{section.heading}</h2>
            <div className="mt-4 max-w-[66ch] whitespace-pre-wrap text-[17px] leading-[1.7] text-ink-2">{section.content}</div>
            {section.formula && <FormulaBlock formula={section.formula} />}
          </div>
          {section.key_points.length > 0 && (
            <aside aria-label={`Key points: ${section.heading}`} className="xl:pt-3">
              <p className="inline-block rounded-[0.2em] bg-accent px-2 py-0.5 text-sm font-semibold text-accent-fg">Remember</p>
              <ul className="mt-3 flex flex-col divide-y divide-border">
                {section.key_points.map((pt, j) => (
                  <li key={j} className="py-2.5 text-[15px] leading-snug text-ink first:pt-0">{pt}</li>
                ))}
              </ul>
            </aside>
          )}
        </section>
      ))}

      <section className="rounded-sheet bg-cloth p-7 text-cloth-fg sm:p-10">
        <h2 className="d3">In short</h2>
        <p className="mt-4 max-w-[62ch] text-lg leading-relaxed">{data.summary}</p>
      </section>

      {data.related_topics.length > 0 && (
        <p className="mt-8 max-w-[66ch] text-[15px] leading-relaxed text-ink-2">
          <span className="font-semibold text-ink">Goes with:</span> {data.related_topics.join(", ")}
        </p>
      )}
    </div>
  );
}
