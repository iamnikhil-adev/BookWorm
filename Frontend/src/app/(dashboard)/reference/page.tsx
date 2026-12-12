"use client";
import { useState, useEffect, useCallback } from "react";
import { FileText } from "lucide-react";
import { LoadingSteps } from "@/components/LoadingSteps";
import { PdfDrop, UploadDone } from "@/components/PdfDrop";
import { ErrorState, LoadingPage, NoSyllabus, PageHeader } from "@/components/StateComponents";
import { getLatestSyllabus, uploadReferenceMaterial, getReferenceMaterials, APIError } from "@/lib/api";
import type { Syllabus, ReferenceMaterial, SyllabusUploadState } from "@/types";

export default function ReferenceMaterialPage() {
  const [syllabus, setSyllabus] = useState<Syllabus | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [materials, setMaterials] = useState<ReferenceMaterial[]>([]);
  const [materialsLoading, setMaterialsLoading] = useState(true);

  const [state, setState] = useState<SyllabusUploadState>("idle");
  const [file, setFile] = useState<File | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const refreshMaterials = useCallback((syllabusId: string) => {
    setMaterialsLoading(true);
    getReferenceMaterials(syllabusId)
      .then((res) => setMaterials(res.materials))
      .catch(() => setMaterials([]))
      .finally(() => setMaterialsLoading(false));
  }, []);

  useEffect(() => {
    getLatestSyllabus()
      .then((s) => {
        setSyllabus(s);
        refreshMaterials(s.syllabus_id);
      })
      .catch(() => setLoadError(true));
  }, [refreshMaterials]);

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
    if (!file || !syllabus) return;
    setState("parsing"); // reusing "parsing" to mean "extracting + indexing" here
    try {
      await uploadReferenceMaterial(syllabus.syllabus_id, file);
      setState("success");
      refreshMaterials(syllabus.syllabus_id);
      setTimeout(() => reset(), 1500);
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

  const reset = () => {
    setState("idle");
    setFile(null);
    setErrorMsg("");
  };

  if (!syllabus && !loadError) return <LoadingPage label="Loading your syllabus…" />;
  if (!syllabus) return <NoSyllabus message="Upload your syllabus first. Reference material is attached to it." />;

  return (
    <main className="wrap !max-w-[1080px]">
      <PageHeader
        title="Reference material"
        sub={`Add textbook chapters, lecture PDFs or past-paper solutions for ${syllabus.university ?? "your syllabus"}. BookWorm leans on them when they’re relevant. It’s optional, and everything works without it.`}
      />

      <div className={`grid items-start gap-10 ${materials.length > 0 ? "lg:grid-cols-[7fr_5fr] lg:gap-14" : ""}`}>
        <div>
          {(state === "idle" || state === "file_selected" || state === "error_format") && (
            <PdfDrop
              prompt="Drop a reference PDF here"
              action="Upload and index"
              file={state === "file_selected" ? file : null}
              error={state === "error_format" ? errorMsg : undefined}
              onFile={handleFile}
              onRemove={reset}
              onSubmit={handleUpload}
            />
          )}
          {state === "parsing" && <LoadingSteps currentStep={`Reading and indexing ${file?.name}`} completedSteps={[]} estimatedSeconds={60} />}
          {state === "success" && <UploadDone title="Indexed." />}
          {(state === "error_parse" || state === "error_upload") && <ErrorState message={errorMsg} onRetry={reset} />}
        </div>

        {!materialsLoading && materials.length > 0 && (
          <section>
            <h2 className="d3">On file</h2>
            <ul className="mt-3 divide-y divide-border border-y border-border">
              {materials.map((m) => (
                <li key={m.id} className="flex items-center gap-4 py-3.5">
                  <FileText size={20} className="shrink-0 text-primary" />
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-medium">{m.filename}</p>
                    <p className="nums text-sm text-ink-3">{m.chunks_indexed} chunks indexed</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}
