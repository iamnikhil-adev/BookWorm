import { PageSkeleton } from "@/components/Skeleton";

export default function StudyLoading() {
  return <PageSkeleton label="Loading topic" blocks={["h-12 max-w-xs", "h-96"]} />;
}
