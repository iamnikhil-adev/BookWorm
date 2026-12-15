import { PageSkeleton } from "@/components/Skeleton";

export default function UploadLoading() {
  return <PageSkeleton label="Loading upload page" blocks={["h-80"]} />;
}
