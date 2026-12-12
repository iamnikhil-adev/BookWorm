import { NoSyllabus, PageHeader } from "@/components/StateComponents";
import { TopicTree } from "@/components/TopicTree";
import { fetchLatestSyllabus } from "@/lib/syllabus";

export const metadata = { title: "Topic Tree · BookWorm" };

export default async function TopicTreePage() {
  const syllabus = await fetchLatestSyllabus();

  if (!syllabus) {
    return (
      <NoSyllabus message="Upload your syllabus PDF and BookWorm will grow it into a tree of units, topics and subtopics." />
    );
  }

  return (
    <main className="wrap">
      <PageHeader
        title="Topic tree"
        sub="Your syllabus as branches. Each unit splits into its topics, and each topic into its subtopics."
      />
      <TopicTree syllabus={syllabus} />
    </main>
  );
}
