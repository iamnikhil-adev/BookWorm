import { NextRequest, NextResponse } from "next/server";
import { getPool, initDb, syllabusBelongsToUser } from "@/lib/db";
import { generateNotes as callAgenticNotes, AgenticError } from "@/lib/agentic";
import { getStudentContext } from "@/lib/profile";
import { withApiHandler, ApiContext } from "@/lib/apiHandler";
import { parseBody, notesGenerateSchema, ValidationError } from "@/lib/validation";
import type { RowDataPacket } from "mysql2";

// 60s is the maximum Vercel allows on the Hobby (free) plan even with this
// set explicitly — Pro/Enterprise can go higher. Without an explicit
// maxDuration, Vercel falls back to a shorter, undocumented default, which
// can silently cut off a generation call before the AgenticService call
// (and its own retry budget — see llm_service.py) has a chance to finish.
// If this project moves to a paid Vercel plan, raise this accordingly.
export const maxDuration = 60;

// ── POST /api/notes/generate ──────────────────────────────────────────────────
export const POST = withApiHandler(
  async (req: NextRequest, ctx: ApiContext) => {
    await initDb();

    let body;
    try {
      body = await parseBody(req, notesGenerateSchema);
    } catch (err) {
      if (err instanceof ValidationError) {
        return NextResponse.json({ detail: err.issues.join("; ") }, { status: 400 });
      }
      throw err;
    }
    const { topic_id, topic_name, subject, unit_title, syllabus_context, syllabus_id, force_regenerate } = body;

    // BUG FIX (see CHANGES-BUGFIXES.md): syllabus_id is client-supplied and
    // feeds AgenticService's RAG grounding — verify ownership before using
    // it for anything (same issue and fix as mcq/generate).
    if (syllabus_id && !(await syllabusBelongsToUser(syllabus_id, ctx.userId as string))) {
      return NextResponse.json({ detail: "Syllabus not found." }, { status: 404 });
    }

    const pool = getPool();

    // ── Cache check ──────────────────────────────────────────────────────────
    if (!force_regenerate) {
      const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT content_json FROM notes
         WHERE topic_id = ? AND syllabus_id = ?
         ORDER BY created_at DESC LIMIT 1`,
        [topic_id, syllabus_id],
      );
      const row = rows[0];
      if (row) {
        const cached = JSON.parse(row.content_json);
        cached._cached = true;
        return NextResponse.json(cached);
      }
    }

    // ── Delegate to AgenticService ───────────────────────────────────────────
    try {
      const student_context = ctx.userId ? await getStudentContext(ctx.userId) : undefined;

      const notes = await callAgenticNotes({
        topic_id,
        topic_name,
        subject,
        unit_title,
        syllabus_context,
        syllabus_id: syllabus_id || undefined,
        student_context,
      });

      await pool.query(
        `INSERT INTO notes (id, syllabus_id, topic_id, topic_name, subject, content_json)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           syllabus_id = VALUES(syllabus_id),
           topic_name = VALUES(topic_name),
           subject = VALUES(subject),
           content_json = VALUES(content_json)`,
        [notes.note_id, syllabus_id, topic_id, topic_name, subject, JSON.stringify(notes)],
      );

      (notes as Record<string, unknown>)._cached = false;
      return NextResponse.json(notes);
    } catch (err) {
      if (err instanceof AgenticError) {
        return NextResponse.json({ detail: err.detail }, { status: err.status || 502 });
      }
      const detail = err instanceof Error ? err.message : "Notes generation failed.";
      return NextResponse.json({ detail }, { status: 502 });
    }
  },
  { rateLimit: "generation" },
);
