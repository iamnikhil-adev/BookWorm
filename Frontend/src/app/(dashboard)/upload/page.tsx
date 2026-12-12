"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoadingSteps } from "@/components/LoadingSteps";
import { PdfDrop, UploadDone } from "@/components/PdfDrop";
import { ErrorState, PageHeader } from "@/components/StateComponents";
import { uploadSyllabus, APIError } from "@/lib/api";
import type { SyllabusUploadState } from "@/types";

const PARSE_STEPS = [
  "Uploading file…",
  "Reading PDF content…",
  "Identifying subjects and units…",
  "Mapping topics and subtopics…",
  "Finalising syllabus structure…",
];

export default function UploadPage() {
  const router = useRouter();
  const [state, setState] = useState<SyllabusUploadState>("idle");
  const [file, setFile] = useState<File | null>(null);
  const [currentStep, setCurrentStep] = useState("");
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState("");

  const handleFile = (f: File) => {
    if (!f.name.toLowerCase().endsWith(".pdf")) {
      setState("error_format");
      setErrorMsg("Please upload a PDF file.");
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      setState("error_format");
      setErrorMsg("File must be under 10 MB.");
      return;
    }
    setFile(f);
    setState("file_selected");
  };

  const handleUpload = async () => {
    if (!file) return;

    setState("parsing");
    setCompletedSteps([]);

    try {
      await runRealUpload(file);
      setState("success");
      setTimeout(() => router.push("/dashboard"), 1200);
    } catch (err) {
      const msg =
        err instanceof APIError
          ? err.detail
          : err instanceof Error
          ? err.message
          : "Upload failed. Please try again.";
      setErrorMsg(msg);
      setState(err instanceof APIError && err.status === 422 ? "error_parse" : "error_upload");
    }
  };

  const runRealUpload = async (f: File) => {
    // Animate steps while the real API runs (~15–40 s)
    let idx = 0;
    setCurrentStep(PARSE_STEPS[0]);
    const ticker = setInterval(() => {
      idx = Math.min(idx + 1, PARSE_STEPS.length - 1);
      setCompletedSteps(PARSE_STEPS.slice(0, idx));
      setCurrentStep(PARSE_STEPS[idx]);
    }, 4500);

    try {
      await uploadSyllabus(f);
    } finally {
      clearInterval(ticker);
    }
  };

  const reset = () => {
    setState("idle");
    setFile(null);
    setCompletedSteps([]);
    setErrorMsg("");
  };

  return (
    <main className="wrap !max-w-[960px]">
      <PageHeader
        title="Feed it your syllabus."
        sub="A PDF from your university portal, class notes or a course outline. BookWorm pulls out every subject, unit and topic."
      />

      {(state === "idle" || state === "file_selected" || state === "error_format") && (
        <>
          <PdfDrop
            prompt="Drop your syllabus PDF here"
            action="Upload and analyse"
            file={state === "file_selected" ? file : null}
            error={state === "error_format" ? errorMsg : undefined}
            onFile={handleFile}
            onRemove={reset}
            onSubmit={handleUpload}
          />
          <p className="mt-6 text-sm text-ink-2">
            Works with SPPU, Mumbai University, VTU, GTU, Anna University, and more.
          </p>
        </>
      )}
      {state === "parsing" && <LoadingSteps currentStep={currentStep} completedSteps={completedSteps} estimatedSeconds={30} />}
      {state === "success" && <UploadDone title="Syllabus ready." sub="Taking you to your dashboard…" />}
      {(state === "error_parse" || state === "error_upload") && <ErrorState message={errorMsg} onRetry={reset} />}
    </main>
  );
}
