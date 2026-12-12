"use client";
import Link from "next/link";
import { AlertTriangle, ArrowRight, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WormMark } from "@/components/Logo";
import { WormLoader } from "@/components/Worm";

// ─── Page header ──────────────────────────────────────────────────────────────

export function PageHeader({ title, sub, children }: { title: string; sub?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-5 lg:mb-10">
      <div>
        <h1 className="d2">{title}</h1>
        {sub && <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-ink-2">{sub}</p>}
      </div>
      {children}
    </header>
  );
}

// ─── No syllabus yet ──────────────────────────────────────────────────────────

export function NoSyllabus({ message }: { message: string }) {
  return (
    <main className="mx-auto flex min-h-[80dvh] max-w-xl flex-col items-center justify-center px-5 py-16 text-center">
      <span className="flex h-28 w-28 items-center justify-center rounded-full bg-cloth">
        <WormMark className="h-24 w-24" />
      </span>
      <h1 className="d2 mt-8">Nothing to chew on yet.</h1>
      <p className="mt-4 max-w-md text-[17px] leading-relaxed text-ink-2">{message}</p>
      <Button asChild size="lg" className="mt-8">
        <Link href="/upload">Upload your syllabus <ArrowRight size={18} /></Link>
      </Button>
    </main>
  );
}

/** Whole-page wait while the syllabus loads. */
export function LoadingPage({ label }: { label: string }) {
  return (
    <div role="status" className="flex min-h-[80dvh] flex-col items-center justify-center gap-5">
      <WormLoader />
      <p className="text-[15px] text-ink-2">{label}</p>
    </div>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────

interface EmptyStateProps {
  message: string;
  suggestion?: string;
  children?: React.ReactNode;
}

export function EmptyState({ message, suggestion, children }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center rounded-box border border-dashed border-border px-6 py-16 text-center">
      <p className="d3">{message}</p>
      {suggestion && <p className="mt-3 max-w-md text-[15px] leading-relaxed text-ink-2">{suggestion}</p>}
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}

// ─── Stale Warning ────────────────────────────────────────────────────────────

export function StaleWarning({ onRegenerate }: { onRegenerate: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-box bg-warn/10 px-5 py-4 text-warn">
      <p className="flex items-center gap-2.5 text-sm font-medium">
        <AlertTriangle size={16} className="shrink-0" />
        Your syllabus was updated. This content may be outdated.
      </p>
      <Button size="sm" variant="outline" onClick={onRegenerate}>
        <RefreshCw size={14} /> Regenerate
      </Button>
    </div>
  );
}

// ─── Error State ──────────────────────────────────────────────────────────────

export function ErrorState({ message, onRetry }: { message?: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center rounded-box bg-bad/10 px-6 py-14 text-center">
      <AlertTriangle size={24} className="text-bad" />
      <p className="mt-4 max-w-lg text-[17px] font-medium text-ink">
        {message ?? "Something went wrong. Please try again."}
      </p>
      <p className="mt-2 text-sm text-ink-2">If this keeps happening, try refreshing the page.</p>
      <Button variant="outline" onClick={onRetry} className="mt-6">
        <RefreshCw size={15} /> Try again
      </Button>
    </div>
  );
}

// ─── Formula Block ────────────────────────────────────────────────────────────

export function FormulaBlock({ formula }: { formula: string }) {
  return (
    <code className="my-5 block overflow-x-auto rounded-[min(var(--r-box),14px)] bg-muted px-5 py-4 font-mono text-[14px] leading-relaxed text-ink">
      {formula}
    </code>
  );
}

// ─── Idle Generate Card ────────────────────────────────────────────────────────

interface IdleGenerateProps {
  label: string;
  title: string;
  description: string;
  estimatedTime: string;
  onGenerate: () => void;
  disabled?: boolean;
  children?: React.ReactNode;
}

export function IdleGenerateCard({ label, title, description, estimatedTime, onGenerate, disabled, children }: IdleGenerateProps) {
  return (
    <div className="relative overflow-hidden rounded-sheet bg-cloth px-6 py-12 text-cloth-fg sm:px-12 sm:py-16">
      <WormMark className="pointer-events-none absolute -bottom-[18%] -right-4 hidden h-[120%] w-auto md:block" />
      <div className="relative max-w-md">
        <h2 className="d2">{title}</h2>
        <p className="mt-4 text-[17px] leading-relaxed opacity-85">{description}</p>
        {children && <div className="mt-7">{children}</div>}
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Button size="lg" variant="accent" onClick={onGenerate} disabled={disabled}>{label}</Button>
          <span className="text-sm opacity-85">Takes {estimatedTime}</span>
        </div>
      </div>
    </div>
  );
}
