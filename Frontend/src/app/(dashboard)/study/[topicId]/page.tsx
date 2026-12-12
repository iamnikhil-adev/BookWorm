"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, List, X } from "lucide-react";
import { SyllabusTree } from "@/components/SyllabusTree";
import { NotesView } from "@/components/NotesView";
import { MCQQuiz } from "@/components/MCQQuiz";
import { LoadingPage } from "@/components/StateComponents";
import { Button } from "@/components/ui/button";
import { getLatestSyllabus } from "@/lib/api";
import type { Syllabus, SyllabusTopic } from "@/types";

type Tab = "notes" | "mcq";

const TABS: { id: Tab; label: string }[] = [
  { id: "notes", label: "Notes" },
  { id: "mcq",   label: "Quiz" },
];

interface ResolvedTopic extends SyllabusTopic {
  subject: string;
  unit_title: string;
}

/** Find a topic by id in the syllabus, plus its subject/unit and sibling topic names. */
function resolveTopic(syllabus: Syllabus, topicId: string): { topic: ResolvedTopic; syllabusContext: string[] } | null {
  for (const subject of syllabus.subjects) {
    for (const unit of subject.units) {
      const topic = unit.topics.find((t) => t.topic_id === topicId);
      if (topic) {
        return {
          topic: { ...topic, subject: subject.name, unit_title: unit.title },
          syllabusContext: unit.topics.filter((t) => t.topic_id !== topicId).map((t) => t.name),
        };
      }
    }
  }
  return null;
}

export default function StudyPage() {
  const { topicId } = useParams<{ topicId: string }>();
  const [activeTab, setActiveTab] = useState<Tab>("notes");
  const [syllabus, setSyllabus] = useState<Syllabus | null>(null);
  const [loadError, setLoadError] = useState(false);
  // Below lg the syllabus column is hidden, so it opens as an overlay instead.
  const [mobileSyllabusOpen, setMobileSyllabusOpen] = useState(false);

  useEffect(() => {
    getLatestSyllabus()
      .then(setSyllabus)
      .catch(() => setLoadError(true));
  }, []);

  useEffect(() => {
    if (!mobileSyllabusOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileSyllabusOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileSyllabusOpen]);

  if (!syllabus && !loadError) return <LoadingPage label="Loading your syllabus…" />;

  const resolved = syllabus ? resolveTopic(syllabus, topicId) : null;

  if (!syllabus || !resolved) {
    return (
      <div className="flex min-h-[80dvh] flex-col items-center justify-center gap-6 px-5 text-center">
        <h1 className="d2">Topic not found</h1>
        <Button asChild variant="outline">
          <Link href="/dashboard"><ArrowLeft size={16} /> Back to dashboard</Link>
        </Button>
      </div>
    );
  }

  const { topic, syllabusContext } = resolved;

  return (
    <div className="lg:flex">
      <aside className="sticky top-0 hidden h-dvh w-[290px] shrink-0 overflow-y-auto border-r border-border px-4 py-8 lg:block">
        <SyllabusTree syllabus={syllabus} activeTopicId={topicId} />
      </aside>

      <main className="min-w-0 flex-1">
        <header className="px-4 pt-8 sm:px-8 lg:px-14 lg:pt-12">
          <h1 className="d2 max-w-[18ch]">{topic.name}</h1>
          <p className="mt-3 text-[15px] text-ink-2">{topic.unit_title}, {topic.subject}</p>
        </header>

        <div className="sticky top-16 z-20 mt-6 bg-page px-4 sm:px-8 lg:top-0 lg:px-14">
          <div className="flex items-center justify-between gap-4 py-3">
            <div role="tablist" aria-label="Study mode" className="flex rounded-ctl bg-muted p-1">
              {TABS.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  id={`tab-${id}`}
                  aria-selected={activeTab === id}
                  aria-controls="study-panel"
                  onClick={() => setActiveTab(id)}
                  className={`relative h-10 rounded-ctl px-6 text-sm font-semibold transition-colors ${
                    activeTab === id ? "text-ink" : "text-ink-2 hover:text-ink"
                  }`}
                >
                  {activeTab === id && (
                    <motion.span
                      layoutId="study-tab"
                      className="absolute inset-0 rounded-[inherit] bg-surface shadow-lift"
                      transition={{ type: "spring", stiffness: 420, damping: 36 }}
                    />
                  )}
                  <span className="relative">{label}</span>
                </button>
              ))}
            </div>
            <Button size="sm" variant="outline" className="lg:hidden" onClick={() => setMobileSyllabusOpen(true)}>
              <List size={15} /> Topics
            </Button>
          </div>
          <div aria-hidden="true" className="h-[3px] bg-border">
            {activeTab === "notes" && <div className="read-progress h-full origin-left bg-primary" />}
          </div>
        </div>

        <div id="study-panel" role="tabpanel" aria-labelledby={`tab-${activeTab}`} className="px-4 py-8 sm:px-8 lg:px-14 lg:py-12">
          {activeTab === "notes" && (
            <NotesView
              topicId={topicId}
              topicName={topic.name}
              subject={topic.subject}
              unitTitle={topic.unit_title}
              syllabusContext={syllabusContext}
              syllabusId={syllabus.syllabus_id}
            />
          )}
          {activeTab === "mcq" && (
            <MCQQuiz
              topicId={topicId}
              topicName={topic.name}
              subject={topic.subject}
              syllabusContext={syllabusContext}
              syllabusId={syllabus.syllabus_id}
            />
          )}
        </div>
      </main>

      {mobileSyllabusOpen && (
        <div role="dialog" aria-modal="true" aria-label="Topics" className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setMobileSyllabusOpen(false)} />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col bg-page"
          >
            <div className="flex shrink-0 items-center justify-between px-5 py-4">
              <span className="d3">Topics</span>
              <button
                type="button"
                autoFocus
                onClick={() => setMobileSyllabusOpen(false)}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-muted text-ink"
                aria-label="Close topics"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 pb-8">
              <SyllabusTree syllabus={syllabus} activeTopicId={topicId} />
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
