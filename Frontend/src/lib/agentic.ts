/**
 * BookWorm — AgenticService client
 *
 * Replaces the axios calls that used to live in Backend-Express/src/routes/*.js.
 * Used only inside Next.js Route Handlers (server-side) — never imported into
 * client components, since AGENTIC_SERVICE_URL is an internal-only address.
 *
 * Configure via AGENTIC_SERVICE_URL in .env.local, e.g.:
 *   AGENTIC_SERVICE_URL=https://studyos-agentic.onrender.com     (prod)
 *   AGENTIC_SERVICE_URL=http://localhost:8000                    (dev)
 */

import { getServiceToken } from "./serviceAuth";

const AGENTIC = process.env.AGENTIC_SERVICE_URL ?? "http://localhost:8000";

export class AgenticError extends Error {
  constructor(
    public status: number,
    public detail: string,
  ) {
    super(detail);
    this.name = "AgenticError";
  }
}

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let detail = `AgenticService HTTP ${res.status}`;
    try {
      const body = await res.json();
      detail = body.detail ?? detail;
    } catch {
      // ignore — keep default detail
    }
    throw new AgenticError(res.status, detail);
  }
  return res.json() as Promise<T>;
}

/** Forwards a raw PDF file to /agent/parse-syllabus. */
export async function parseSyllabus(file: File): Promise<unknown> {
  const form = new FormData();
  form.append("file", file, file.name);
  form.append("filename", file.name);

  const res = await fetch(`${AGENTIC}/agent/parse-syllabus`, {
    method: "POST",
    headers: { Authorization: `Bearer ${await getServiceToken()}` },
    body: form,
    // 210s budget: covers the OCR fallback path (several seconds/page for
    // scanned PDFs, up to 40 pages) plus the LLM parse call.
    signal: AbortSignal.timeout(210_000),
  });
  return handle(res);
}

/** Forwards one raw reference PDF (textbook chapter, lecture notes, etc.) to /agent/ingest-reference-material. */
export async function ingestReferenceMaterial(
  syllabusId: string,
  file: File,
): Promise<{ filename: string; chunks_indexed: number; text_length: number }> {
  const form = new FormData();
  form.append("syllabus_id", syllabusId);
  form.append("file", file, file.name);

  const res = await fetch(`${AGENTIC}/agent/ingest-reference-material`, {
    method: "POST",
    headers: { Authorization: `Bearer ${await getServiceToken()}` },
    body: form,
    // Same budget as syllabus parsing — covers the OCR fallback path for
    // scanned reference PDFs plus embedding/indexing time.
    signal: AbortSignal.timeout(210_000),
  });
  return handle(res);
}

export interface GenerateNotesPayload {
  topic_id: string;
  topic_name: string;
  subject: string;
  unit_title: string;
  syllabus_context: string[];
  syllabus_id?: string;
  student_context?: string;
}

export async function generateNotes(
  payload: GenerateNotesPayload,
): Promise<{ note_id: string; [key: string]: unknown }> {
  const res = await fetch(`${AGENTIC}/agent/generate-notes`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${await getServiceToken()}` },
    body: JSON.stringify(payload),
    // 180s budget: the backend's generate->validate->repair workflow can
    // invoke the LLM twice in the worst case (a generate pass, then a
    // repair pass if validation fails), each independently retried up to
    // 3 attempts x 25s server-side (~75s) -> up to ~154s worst case.
    signal: AbortSignal.timeout(180_000),
  });
  return handle(res);
}

export interface GenerateMCQPayload {
  topic_id: string;
  topic_name: string;
  subject: string;
  count: number;
  difficulty: string;
  syllabus_context: string[];
  syllabus_id?: string;
  student_context?: string;
}

export async function generateMCQ(
  payload: GenerateMCQPayload,
): Promise<{ mcq_set_id: string; [key: string]: unknown }> {
  const res = await fetch(`${AGENTIC}/agent/generate-mcq`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${await getServiceToken()}` },
    body: JSON.stringify(payload),
    // Same generate+repair worst-case budget as generate-notes — see comment there.
    signal: AbortSignal.timeout(180_000),
  });
  return handle(res);
}

export interface GenerateStudyPlanPayload {
  syllabus_id: string;
  syllabus: unknown; // full parsed syllabus contract
  exam_date: string; // YYYY-MM-DD
}

export async function generateStudyPlan(
  payload: GenerateStudyPlanPayload,
): Promise<{ study_plan_id: string; [key: string]: unknown }> {
  const res = await fetch(`${AGENTIC}/agent/generate-study-plan`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${await getServiceToken()}` },
    body: JSON.stringify(payload),
    // Plans can span many days/topics, use a larger max_tokens (8192) than
    // notes/MCQ, and carry the same generate+repair doubling risk — see
    // the comment on generateNotes above.
    signal: AbortSignal.timeout(210_000),
  });
  return handle(res);
}