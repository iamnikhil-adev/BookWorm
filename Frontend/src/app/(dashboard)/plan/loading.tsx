import { PageSkeleton } from "@/components/Skeleton";

export default function PlanLoading() {
  return <PageSkeleton label="Loading study plan" blocks={["h-36", "h-28", "h-28", "h-28"]} />;
}
