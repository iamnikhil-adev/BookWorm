import { Skeleton } from "@/components/Skeleton";

export default function TopicTreeLoading() {
  return (
    <div className="mx-auto max-w-screen-xl px-4 py-6 sm:px-5" role="status" aria-label="Loading topic tree">
      <Skeleton className="mb-2 h-7 w-48" />
      <Skeleton className="mb-6 h-4 w-80" />
      <Skeleton className="h-[480px] w-full rounded-xl" />
    </div>
  );
}
