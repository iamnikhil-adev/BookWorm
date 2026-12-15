import { PageSkeleton } from "@/components/Skeleton";

export default function TopicTreeLoading() {
  return <PageSkeleton label="Loading topic tree" blocks={["h-[520px]"]} />;
}
