/**
 * BookWorm API client
 *
 * Calls the Next.js API routes (Frontend/src/app/api/**) directly — same
 * origin, so no separate gateway service is needed. Those routes delegate
 * AI work server-side to the Python AgenticService and cache results in MySQL.
 *
 * Set NEXT_PUBLIC_API_URL in .env.local only if you ever split the API
 * routes into a separately-deployed service (default: same origin, "").
 */

import type {
  Syllabus,
  Note,
  MCQSet,
  AttemptSubmitInput,
  AttemptRollup,
  TopicMastery,
  RevisionItem,
  DailyGoal,
  WeeklyGoal,
  DashboardAnalytics,
  SuggestedDifficulty,
  ReferenceMaterial,
} from "@/types";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "";

// ─── Helpers ──────────────────────────────────────────────────────────────────

class APIError extends Error {
  constructor(
    public status: number,
    public detail: string,
  ) {
    super(`API ${status}: ${detail}`);
    this.name = "APIError";
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const isFormData = init?.body instanceof FormData;
  const headers: Record<string, string> = isFormData
    ? {}
    : { "Content-Type": "application/json" };

  const res = await fetch(`${BASE}${path}`, { ...init, headers: { ...headers, ...init?.headers } });

  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      detail = body.detail ?? detail;
    } catch {
      detail = await res.text().catch(() => detail);
    }
    throw new APIError(res.status, detail);
  }

  return res.json() as Promise<T>;
}

// ─── Upload ───────────────────────────────────────────────────────────────────

export async function uploadSyllabus(file: File): Promise<Syllabus> {
  const form = new FormData();
  form.append("file", file);
  return request<Syllabus>("/api/upload", { method: "POST", body: form });
}

export async function getLatestSyllabus(): Promise<Syllabus> {
  return request<Syllabus>("/api/upload/latest");
}

// ─── Notes ────────────────────────────────────────────────────────────────────

export interface GenerateNotesInput {
  topic_id: string;
  topic_name: string;
  subject: string;
  unit_title: string;
  syllabus_context: string[];
  syllabus_id?: string;
  force_regenerate?: boolean;
}

export async function generateNotes(input: GenerateNotesInput): Promise<Note & { _cached: boolean }> {
  return request<Note & { _cached: boolean }>("/api/notes/generate", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function getNotes(topicId: string, syllabusId: string): Promise<Note> {
  return request<Note>(`/api/notes/${topicId}?syllabus_id=${encodeURIComponent(syllabusId)}`);
}

export async function deleteNotes(topicId: string, syllabusId: string): Promise<void> {
  await request<void>(`/api/notes/${topicId}?syllabus_id=${encodeURIComponent(syllabusId)}`, { method: "DELETE" });
}

// ─── MCQ ───────────────────────────────────────────────────────────────────────

export interface GenerateMCQInput {
  topic_id: string;
  topic_name: string;
  subject: string;
  count?: number;
  difficulty?: "easy" | "medium" | "hard" | "mixed";
  syllabus_context?: string[];
  syllabus_id?: string;
  force_regenerate?: boolean;
}

export async function generateMCQ(input: GenerateMCQInput): Promise<MCQSet & { _cached: boolean }> {
  return request<MCQSet & { _cached: boolean }>("/api/mcq/generate", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function getMCQ(topicId: string, syllabusId: string): Promise<MCQSet> {
  return request<MCQSet>(`/api/mcq/${topicId}?syllabus_id=${encodeURIComponent(syllabusId)}`);
}

export async function deleteMCQ(topicId: string, syllabusId: string): Promise<void> {
  await request<void>(`/api/mcq/${topicId}?syllabus_id=${encodeURIComponent(syllabusId)}`, { method: "DELETE" });
}

// ─── Health ───────────────────────────────────────────────────────────────────

export async function checkHealth(): Promise<{ status: string; version: string }> {
  return request("/api/health");
}

// ─── Reference material ─────────────────────────────────────────────────────

export async function uploadReferenceMaterial(
  syllabusId: string,
  file: File,
): Promise<{ id: string; filename: string; chunks_indexed: number }> {
  const form = new FormData();
  form.append("syllabus_id", syllabusId);
  form.append("file", file);
  return request("/api/reference", { method: "POST", body: form });
}

export async function getReferenceMaterials(
  syllabusId: string,
): Promise<{ materials: ReferenceMaterial[] }> {
  return request(`/api/reference?syllabus_id=${encodeURIComponent(syllabusId)}`);
}

// ─── Personalized Learning ──────────────────────────────────────────────────

export async function submitAttempt(input: AttemptSubmitInput): Promise<AttemptRollup> {
  return request<AttemptRollup>("/api/attempts/submit", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function getProgress(syllabusId: string): Promise<{ topics: TopicMastery[]; overall_accuracy: number | null; total_attempts: number }> {
  return request(`/api/progress?syllabus_id=${encodeURIComponent(syllabusId)}`);
}

export async function getDailyGoal(syllabusId: string): Promise<DailyGoal> {
  return request<DailyGoal>(`/api/goals/daily?syllabus_id=${encodeURIComponent(syllabusId)}`);
}

export async function updateDailyGoal(syllabusId: string, targetQuestions: number): Promise<DailyGoal> {
  return request<DailyGoal>("/api/goals/daily", {
    method: "POST",
    body: JSON.stringify({ syllabus_id: syllabusId, target_questions: targetQuestions }),
  });
}

export async function getWeeklyGoal(syllabusId: string): Promise<WeeklyGoal> {
  return request<WeeklyGoal>(`/api/goals/weekly?syllabus_id=${encodeURIComponent(syllabusId)}`);
}

export async function updateWeeklyGoal(syllabusId: string, targetTopics: number): Promise<WeeklyGoal> {
  return request<WeeklyGoal>("/api/goals/weekly", {
    method: "POST",
    body: JSON.stringify({ syllabus_id: syllabusId, target_topics: targetTopics }),
  });
}

export async function getRevisionSchedule(syllabusId: string): Promise<{ items: RevisionItem[] }> {
  return request(`/api/revision?syllabus_id=${encodeURIComponent(syllabusId)}`);
}

export async function getDashboardAnalytics(syllabusId: string): Promise<DashboardAnalytics> {
  return request<DashboardAnalytics>(`/api/analytics/dashboard?syllabus_id=${encodeURIComponent(syllabusId)}`);
}

export async function getSuggestedDifficulty(topicId: string): Promise<SuggestedDifficulty> {
  const res = await request<{ suggested_difficulty: SuggestedDifficulty }>(
    `/api/mcq/suggested-difficulty?topic_id=${encodeURIComponent(topicId)}`,
  );
  return res.suggested_difficulty;
}

export { APIError };
