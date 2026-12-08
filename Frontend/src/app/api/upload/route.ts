import { NextRequest, NextResponse } from "next/server";
import { getPool, initDb } from "@/lib/db";
import { parseSyllabus, AgenticError } from "@/lib/agentic";
import { withApiHandler, ApiContext } from "@/lib/apiHandler";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB — same limit as the old multer config

// See the comment on maxDuration in app/api/notes/generate/route.ts. Note
// this route's own AgenticService call budget (210s in lib/agentic.ts, to
// cover OCR fallback on scanned PDFs) already exceeds even this ceiling —
// see the note in that file.
export const maxDuration = 60;

// ── POST /api/upload ──────────────────────────────────────────────────────────
export const POST = withApiHandler(
  async (req: NextRequest, ctx: ApiContext) => {
    await initDb();
    const userId = ctx.userId as string;

    const form = await req.formData();
    const file = form.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ detail: "No PDF file provided." }, { status: 400 });
    }

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      return NextResponse.json({ detail: "Only PDF files are accepted." }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ detail: "File exceeds 10 MB limit." }, { status: 400 });
    }

    try {
      // Forward raw bytes to Python AgenticService for parsing
      const parsed = (await parseSyllabus(file)) as {
        syllabus_id: string;
        [key: string]: unknown;
      };

      // Cache in MySQL.
      const pool = getPool();

      await pool.query(
        `INSERT INTO syllabi (id, user_id, filename, parsed_json)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           user_id = VALUES(user_id),
           filename = VALUES(filename),
           parsed_json = VALUES(parsed_json)`,
        [parsed.syllabus_id, userId, file.name, JSON.stringify(parsed)],
      );

      return NextResponse.json(parsed);
    } catch (err) {
      if (err instanceof AgenticError) {
        return NextResponse.json({ detail: err.detail }, { status: err.status || 502 });
      }
      // TEMP DEBUG: "fetch failed" hides the real cause (ECONNREFUSED, proxy
      // interference, DNS, etc.) inside err.cause. Log it to find the real issue.
      console.error("Upload failed — full error:", err);
      if (err instanceof Error && "cause" in err) {
        console.error("Upload failed — cause:", err.cause);
      }
      const detail = err instanceof Error ? err.message : "Syllabus parsing failed.";
      return NextResponse.json({ detail }, { status: 502 });
    }
  },
  { rateLimit: "generation" },
);
