"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check, RotateCcw, X } from "lucide-react";
import type { MCQSet, MCQOption, MCQState, SuggestedDifficulty } from "@/types";
import { generateMCQ, deleteMCQ, submitAttempt, getSuggestedDifficulty, APIError } from "@/lib/api";
import { LoadingSteps } from "@/components/LoadingSteps";
import { ErrorState, StaleWarning, IdleGenerateCard } from "@/components/StateComponents";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { WormBar } from "@/components/Worm";

const REAL_STEPS = ["Sending to BookWorm…", "Writing question stems…", "Crafting plausible distractors…", "Validating output…"];
const OPTIONS: MCQOption[] = ["A", "B", "C", "D"];

const DIFFICULTY_BADGE = { easy: "good", medium: "warn", hard: "bad" } as const;

const DIFFICULTY_CHOICES: { value: SuggestedDifficulty; label: string }[] = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
  { value: "mixed", label: "Mixed" },
];

interface MCQQuizProps {
  topicId: string;
  topicName: string;
  subject: string;
  syllabusContext?: string[];
  syllabusId?: string;
}

export function MCQQuiz({ topicId, topicName, subject, syllabusContext = [], syllabusId }: MCQQuizProps) {
  const [status, setStatus] = useState<MCQState>("idle");
  const [data, setData] = useState<MCQSet | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, MCQOption>>({});
  const [currentStep, setCurrentStep] = useState("");
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [wasCached, setWasCached] = useState(false);
  const [suggested, setSuggested] = useState<SuggestedDifficulty | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<SuggestedDifficulty>("mixed");
  // Tracks the difficulty actually sent on the last successful generate, so
  // switching the picker to a different value forces a fresh request instead
  // of silently returning a cached set built at the old difficulty (the
  // cache below is keyed on topic_id only, not difficulty).
  const [lastGeneratedDifficulty, setLastGeneratedDifficulty] = useState<SuggestedDifficulty | null>(null);

  // Fetch a difficulty suggestion based on the student's own accuracy on this
  // topic — shown as a hint only; they still tap "Start Quiz" themselves and
  // difficulty selection elsewhere stays manual.
  useEffect(() => {
    getSuggestedDifficulty(topicId)
      .then((d) => setSuggested(d === "mixed" ? null : d))
      .catch(() => setSuggested(null));
  }, [topicId]);

  const generate = async (forceRegenerate = false) => {
    // A different difficulty than what's cached must bypass the cache too,
    // or the student taps "Hard" and silently gets back the old "Mixed" set.
    const difficultyChanged =
      lastGeneratedDifficulty !== null && lastGeneratedDifficulty !== selectedDifficulty;
    const effectiveForce = forceRegenerate || difficultyChanged;

    setStatus(effectiveForce ? "regenerating" : "loading");
    setCompletedSteps([]);
    setCurrentIndex(0);
    setAnswers({});
    setError(null);

    const steps = REAL_STEPS;
    let stepIdx = 0;
    setCurrentStep(steps[0]);

    // Animate steps while waiting for the API (it takes ~15–25 s)
    const ticker = setInterval(() => {
      stepIdx = Math.min(stepIdx + 1, steps.length - 1);
      setCompletedSteps(steps.slice(0, stepIdx));
      setCurrentStep(steps[stepIdx]);
    }, 4000);

    try {
      if (difficultyChanged) {
        // Same belt-and-suspenders pattern as handleRegenerate: clear the
        // cached row before asking for a fresh one at the new difficulty.
        if (syllabusId) { try { await deleteMCQ(topicId, syllabusId); } catch { /* ignore if not cached */ } }
      }

      const result = await generateMCQ({
        topic_id: topicId,
        topic_name: topicName,
        subject,
        count: 10,
        difficulty: selectedDifficulty,
        syllabus_context: syllabusContext,
        syllabus_id: syllabusId,
        force_regenerate: effectiveForce,
      });

      clearInterval(ticker);
      setWasCached(result._cached ?? false);
      setData(result);
      setLastGeneratedDifficulty(selectedDifficulty);
      setStatus("in_progress");
    } catch (err) {
      clearInterval(ticker);
      const msg =
        err instanceof APIError
          ? err.detail
          : err instanceof Error
          ? err.message
          : "Quiz generation failed.";
      setError(msg);
      setStatus("error");
    }
  };

  const handleRegenerate = async () => {
    // Delete cache first so a stale syllabus produces genuinely new questions
    if (syllabusId) { try { await deleteMCQ(topicId, syllabusId); } catch { /* ignore if not cached */ } }
    await generate(true);
  };

  const handleAnswer = (option: MCQOption) => {
    if (answers[currentIndex] !== undefined || !data) return; // already answered
    setAnswers((prev) => ({ ...prev, [currentIndex]: option }));
    setStatus("question_answered");

    const question = data.questions[currentIndex];
    // Fire-and-forget: recording the attempt shouldn't block or interrupt the
    // quiz. syllabusId should always be set by the time a student can answer
    // (the study page waits on the syllabus before rendering this component
    // at all) — but skip rather than send a malformed request if it's ever
    // missing, since progress tracking is best-effort.
    if (syllabusId) {
      submitAttempt({
        topic_id: topicId,
        topic_name: topicName,
        subject,
        syllabus_id: syllabusId,
        content_type: "mcq",
        difficulty: question.difficulty,
        is_correct: option === question.correct,
      }).catch(() => { /* progress tracking is best-effort */ });
    }
  };

  const handleNext = () => {
    if (!data) return;
    if (currentIndex < data.questions.length - 1) {
      setCurrentIndex((i) => i + 1);
      setStatus("in_progress");
    } else {
      setStatus("completed");
    }
  };

  // A to D or 1 to 4 picks an option. Enter then works because Next takes focus.
  useEffect(() => {
    if (status !== "in_progress") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const option = OPTIONS[Number(e.key) - 1] ?? OPTIONS.find((o) => o === e.key.toUpperCase());
      if (option) handleAnswer(option);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const handleReset = () => {
    setStatus("idle");
    setData(null);
    setAnswers({});
    setCurrentIndex(0);
  };

  if (status === "idle") {
    const pickedDescription =
      selectedDifficulty === "mixed"
        ? "Ten questions, a mix of easy, medium and hard."
        : `Ten ${selectedDifficulty} questions.`;

    return (
      <IdleGenerateCard
        label="Start quiz"
        title="See what stuck."
        description={`${pickedDescription} You get the reasoning after each one.`}
        estimatedTime="15 to 25 seconds"
        onGenerate={() => generate()}
      >
        <div role="group" aria-label="Difficulty" className="flex flex-wrap gap-2">
          {DIFFICULTY_CHOICES.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => setSelectedDifficulty(value)}
              aria-pressed={selectedDifficulty === value}
              className={`h-10 rounded-ctl border px-4 text-sm font-semibold transition-colors focus-visible:outline-current ${
                selectedDifficulty === value
                  ? "border-cloth-fg bg-cloth-fg text-cloth"
                  : "border-cloth-fg/40 hover:border-cloth-fg"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        {suggested && selectedDifficulty !== suggested && (
          <button
            type="button"
            onClick={() => setSelectedDifficulty(suggested)}
            className="mt-4 text-left text-sm underline underline-offset-4 focus-visible:outline-current"
          >
            Going by your past attempts, try {suggested}.
          </button>
        )}
      </IdleGenerateCard>
    );
  }

  if (status === "loading" || status === "regenerating") {
    return (
      <LoadingSteps
        currentStep={currentStep}
        completedSteps={completedSteps}
        estimatedSeconds={20}
      />
    );
  }

  if (status === "error") return <ErrorState message={error ?? undefined} onRetry={() => generate()} />;
  if (status === "empty" || !data) return <ErrorState message="Not enough content to generate a quiz for this topic." onRetry={() => generate()} />;

  // ── Completed ──
  if (status === "completed") {
    const correct = data.questions.filter((q, i) => answers[i] === q.correct).length;
    const total = data.questions.length;
    const pct = Math.round((correct / total) * 100);
    return (
      <div className="max-w-3xl">
        <div className="rounded-sheet bg-cloth p-7 text-cloth-fg sm:p-10">
          <h2 className="d1 nums">{correct}/{total}</h2>
          <p className="mb-6 mt-3 text-lg">
            {pct >= 80 ? "That one’s in the bag." : pct >= 50 ? "Getting there. Review the misses below." : "Worth another read before you retry."}
          </p>
          <WormBar value={pct} label={`${pct}% correct`} tone="bg-accent" />
        </div>
        <ol className="mt-8 divide-y divide-border">
          {data.questions.map((q, i) => {
            const isCorrect = answers[i] === q.correct;
            return (
              <li key={q.id} className="flex items-start gap-4 py-4">
                <span
                  role="img"
                  aria-label={isCorrect ? "Correct" : "Wrong"}
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${isCorrect ? "bg-good/15 text-good" : "bg-bad/15 text-bad"}`}
                >
                  {isCorrect ? <Check size={14} /> : <X size={14} />}
                </span>
                <div>
                  <p className="text-[15px] leading-snug">{q.question}</p>
                  {!isCorrect && (
                    <p className="mt-1.5 text-sm text-ink-2">
                      Answer: <span className="font-semibold text-good">{q.correct}. {q.options[q.correct]}</span>
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
        <Button variant="outline" onClick={handleReset} className="mt-6">
          <RotateCcw size={15} /> Try again
        </Button>
      </div>
    );
  }

  // ── Active Quiz ──
  const question = data.questions[currentIndex];
  const userAnswer = answers[currentIndex];
  const isAnswered = userAnswer !== undefined;
  const total = data.questions.length;

  return (
    <div className="max-w-3xl">
      {status === "stale" && <StaleWarning onRegenerate={handleRegenerate} />}

      <div className="flex items-center justify-between text-sm text-ink-2">
        <span className="nums">
          Question {currentIndex + 1} of {total}{currentIndex === 0 && wasCached ? ", from your saved set" : ""}
        </span>
        <Badge variant={DIFFICULTY_BADGE[question.difficulty]} className="capitalize">{question.difficulty}</Badge>
      </div>
      <WormBar className="mt-3" value={((currentIndex + (isAnswered ? 1 : 0)) / total) * 100} label="Quiz progress" />

      <motion.div
        key={currentIndex}
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        <h2 className="mt-10 text-2xl font-semibold leading-snug tracking-tight sm:text-[28px]">{question.question}</h2>

        <div className="mt-8 flex flex-col gap-3">
          {OPTIONS.map((opt) => {
            const isSelected = userAnswer === opt;
            const isCorrectOpt = opt === question.correct;
            let style = "border-border bg-surface hover:border-primary";
            let letter = "bg-muted text-ink-2 group-hover:bg-primary group-hover:text-primary-fg";
            if (isAnswered) {
              if (isCorrectOpt) { style = "border-good bg-good/10 font-medium"; letter = "bg-good text-page"; }
              else if (isSelected) { style = "border-bad bg-bad/10"; letter = "bg-bad text-page"; }
              else { style = "border-border text-ink-3"; letter = "bg-muted text-ink-3"; }
            }
            return (
              <button
                key={opt}
                type="button"
                onClick={() => handleAnswer(opt)}
                disabled={isAnswered}
                className={`group flex min-h-[60px] items-center gap-4 rounded-box border-2 px-4 py-3 text-left transition-colors ${style}`}
              >
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[min(var(--r-ctl),12px)] text-sm font-bold transition-colors ${letter}`}>
                  {isAnswered && isCorrectOpt ? <Check size={17} /> : isAnswered && isSelected ? <X size={17} /> : opt}
                </span>
                <span className="text-base leading-snug">{question.options[opt]}</span>
              </button>
            );
          })}
        </div>
      </motion.div>

      {isAnswered ? (
        <motion.div
          role="status"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 flex flex-wrap items-end justify-between gap-6"
        >
          <div>
            <p className="text-[17px] font-semibold">{userAnswer === question.correct ? "Right." : `Not quite. It’s ${question.correct}.`}</p>
            <p className="mt-2 max-w-[60ch] text-base leading-relaxed text-ink-2">{question.explanation}</p>
          </div>
          <Button size="lg" autoFocus onClick={handleNext} className="ml-auto">
            {currentIndex < total - 1 ? "Next question" : "See results"} <ArrowRight size={18} />
          </Button>
        </motion.div>
      ) : (
        <p className="mt-6 hidden text-sm text-ink-3 lg:block">Press A, B, C or D to answer, then Enter for the next one.</p>
      )}
    </div>
  );
}
