import Link from "next/link";
import { CalendarDays, FileUp } from "lucide-react";
import { DashboardAnalyticsPanel } from "@/components/DashboardAnalytics";
import { NoSyllabus, PageHeader } from "@/components/StateComponents";
import { SubjectShelf } from "@/components/SubjectShelf";
import { Button } from "@/components/ui/button";
import { fetchLatestSyllabus } from "@/lib/syllabus";

export default async function DashboardPage() {
  const syllabus = await fetchLatestSyllabus();

  if (!syllabus) {
    return (
      <NoSyllabus message="Upload your university syllabus PDF and BookWorm will turn it into structured notes, MCQs, and a day-by-day study plan." />
    );
  }

  const topics = syllabus.subjects.flatMap((s) => s.units.flatMap((u) => u.topics));
  const about = [
    syllabus.university,
    syllabus.semester && `Semester ${syllabus.semester}`,
    `${syllabus.subjects.length} subjects`,
    `${topics.length} topics`,
  ].filter(Boolean).join(", ");

  return (
    <main className="wrap">
      <PageHeader title="Hiya, mate." sub={about}>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/plan"><CalendarDays size={16} /> Study plan</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/upload"><FileUp size={16} /> New syllabus</Link>
          </Button>
        </div>
      </PageHeader>

      {/* Personalized learning analytics, scoped to this syllabus */}
      <DashboardAnalyticsPanel syllabusId={syllabus.syllabus_id} firstTopicId={topics[0]?.topic_id} />

      <h2 className="d3">Your shelf</h2>
      <SubjectShelf subjects={syllabus.subjects} />
    </main>
  );
}
