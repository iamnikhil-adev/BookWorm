"use client";
import { useState } from "react";
import { AlertTriangle, Check, FileText, Upload } from "lucide-react";
import { WormMark } from "@/components/Logo";
import { Button } from "@/components/ui/button";

interface PdfDropProps {
  prompt: string;
  action: string;
  file: File | null;
  error?: string;
  onFile: (file: File) => void;
  onRemove: () => void;
  onSubmit: () => void;
}

/** Drop zone for one PDF. The whole area is a label, so click, tap and keyboard all open the picker. */
export function PdfDrop({ prompt, action, file, error, onFile, onRemove, onSubmit }: PdfDropProps) {
  const [over, setOver] = useState(false);

  return (
    <div
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        if (e.dataTransfer.files[0]) onFile(e.dataTransfer.files[0]);
      }}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
    >
      {file ? (
        <div className="flex min-h-[320px] flex-col items-start justify-between gap-10 rounded-sheet bg-cloth p-7 text-cloth-fg sm:p-10">
          <FileText size={44} strokeWidth={1.4} />
          <div className="w-full">
            <p className="d3 break-words">{file.name}</p>
            <p className="nums mt-2 text-[15px] opacity-85">{(file.size / 1024).toFixed(0)} KB</p>
            <div className="mt-7 flex flex-wrap items-center gap-5">
              <Button size="lg" variant="accent" onClick={onSubmit}><Upload size={18} /> {action}</Button>
              <button type="button" onClick={onRemove} className="text-[15px] font-medium underline underline-offset-4 focus-visible:outline-current">
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <label
          className={`group relative flex min-h-[320px] cursor-pointer flex-col justify-end overflow-hidden rounded-sheet border-2 border-dashed p-7 transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/30 sm:p-10 ${
            over ? "border-primary bg-accent/30" : "border-ink-3/50 bg-surface hover:border-primary"
          }`}
        >
          <input
            type="file"
            accept=".pdf"
            className="sr-only"
            onChange={(e) => {
              if (e.target.files?.[0]) onFile(e.target.files[0]);
              e.target.value = ""; // so the same file can be picked again
            }}
          />
          <span
            className={`absolute right-6 top-6 flex h-24 w-24 items-center justify-center rounded-full bg-cloth transition-transform duration-500 ease-out sm:right-10 sm:top-10 sm:h-32 sm:w-32 ${
              over ? "scale-125" : "group-hover:scale-110"
            }`}
          >
            <WormMark className="h-[86%] w-[86%]" />
          </span>
          <span className="d3 max-w-[12ch]">{over ? "Let go." : prompt}</span>
          <span className="mt-3 text-[15px] text-ink-2">or click to browse. PDF only, 10 MB at most.</span>
        </label>
      )}
      {error && (
        <p role="alert" className="mt-4 flex items-center gap-2.5 text-[15px] font-medium text-bad">
          <AlertTriangle size={17} className="shrink-0" /> {error}
        </p>
      )}
    </div>
  );
}

export function UploadDone({ title, sub }: { title: string; sub?: string }) {
  return (
    <div role="status" className="flex min-h-[320px] flex-col justify-end rounded-sheet bg-accent p-7 text-accent-fg sm:p-10">
      <Check size={44} strokeWidth={1.6} />
      <p className="d2 mt-4">{title}</p>
      {sub && <p className="mt-2 text-[17px]">{sub}</p>}
    </div>
  );
}
