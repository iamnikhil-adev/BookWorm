import { PageSkeleton } from "@/components/Skeleton";

export default function DashboardLoading() {
  return <PageSkeleton label="Loading dashboard" blocks={["h-[300px]", "mt-10 h-[260px]", "h-64"]} />;
}
