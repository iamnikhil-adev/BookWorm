import Link from "next/link";
import { FileUp, Upload } from "lucide-react";
import { TopicTree } from "@/components/TopicTree";
import { Button } from "@/components/ui/button";
import { fetchLatestSyllabus } from "@/lib/syllabus";

export const metadata = { title: "Topic Tree · BookWorm" };

export default async function TopicTreePage() {
  const syllabus = await fetchLatestSyllabus();

  if (!syllabus) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-5 px-5 py-24 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 dark:bg-brand-500/10">
          <FileUp size={26} className="text-brand-500" />
        </div>
        <div>
          <h1 className="font-display text-xl font-bold text-ink">No syllabus yet</h1>
          <p className="mt-1 text-sm text-ink-2">
            Upload your syllabus PDF and BookWorm will grow it into a tree of units, topics and subtopics.
          </p>
        </div>
        <Button asChild size="lg">
          <Link href="/upload">
            <Upload size={16} />
            Upload your syllabus
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-screen-xl px-4 py-6 sm:px-5">
      <div className="mb-5">
        <h1 className="font-display text-2xl font-bold text-ink">Topic Tree</h1>
        <p className="mt-1 text-sm text-ink-2">
          Your syllabus as branches: each unit splits into its topics, and each topic into its subtopics.
        </p>
      </div>
      <TopicTree syllabus={syllabus} />
    </main>
  );
}
