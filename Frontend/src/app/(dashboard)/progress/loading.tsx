import { PageSkeleton } from "@/components/Skeleton";

export default function ProgressLoading() {
  return <PageSkeleton label="Loading progress" blocks={["h-32", "h-16", "h-16", "h-16", "h-16"]} />;
}
