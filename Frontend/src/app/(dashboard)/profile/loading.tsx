import { PageSkeleton } from "@/components/Skeleton";

export default function ProfileLoading() {
  return <PageSkeleton label="Loading profile" blocks={["h-[420px]"]} />;
}
