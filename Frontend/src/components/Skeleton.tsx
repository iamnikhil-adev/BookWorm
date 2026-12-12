export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />;
}

/** Route loading state: a title, a line, and one block per class in `blocks`. */
export function PageSkeleton({ label, blocks }: { label: string; blocks: string[] }) {
  return (
    <div className="wrap" role="status" aria-label={label}>
      <Skeleton className="h-12 w-72 max-w-full" />
      <Skeleton className="mb-10 mt-4 h-5 w-96 max-w-full" />
      <div className="flex flex-col gap-4">
        {blocks.map((b, i) => <Skeleton key={i} className={b} />)}
      </div>
    </div>
  );
}
