// Copies the production settings from your local .env files to the two Vercel
// projects. Run from the repo root: node scripts/vercel-env.mjs
// Values go to Vercel only and are never printed. Re-running overwrites them.
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import { createInterface } from "node:readline/promises";
import { parseEnv } from "node:util";

// Print the message only: a full error can echo the connection string.
process.on("uncaughtException", (err) => {
  console.error(`Stopped: ${err.message || err.code}`);
  process.exit(1);
});

const TEAM = "team_vbcc9VO5cbGgZ43oeUpkzJ9J";
const AI_URL = "https://bookworm-ai-omega.vercel.app";

const require = createRequire(new URL("../Frontend/package.json", import.meta.url));
const mysql = require("mysql2/promise");
const read = (path) => parseEnv(readFileSync(new URL(path, import.meta.url), "utf8"));

const front = read("../Frontend/.env.local");
const ai = read("../AgenticService/.env");

function need(env, ...keys) {
  return Object.fromEntries(
    keys.map((key) => {
      if (!env[key]) throw new Error(`${key} is missing from your local .env files.`);
      return [key, env[key]];
    }),
  );
}

// TiDB's copied string points at a system database; use our own, over TLS.
async function prepareDatabase(input) {
  const url = new URL(input.trim().replace(/^["']|["']$/g, ""));
  if (url.protocol !== "mysql:") throw new Error("That is not a mysql:// connection string.");
  url.search = "";
  url.searchParams.set("ssl", '{"rejectUnauthorized":true}');
  const db = await mysql.createConnection({ uri: url.href });
  await db.query("CREATE DATABASE IF NOT EXISTS bookworm");
  await db.end();
  url.pathname = "/bookworm";
  return url.href;
}

function push(project, vars) {
  for (const [key, value] of Object.entries(vars)) {
    const body = JSON.stringify({
      key,
      value,
      type: key.startsWith("NEXT_PUBLIC_") ? "plain" : "sensitive",
      target: ["production", "preview"],
    });
    const { status, stderr } = spawnSync(
      `npx --yes vercel api /v10/projects/${project}/env -X POST -q upsert=true -q teamId=${TEAM} --input - --silent`,
      { input: body, shell: true, encoding: "utf8" },
    );
    if (status !== 0) throw new Error(`Could not save ${key} to ${project}: ${stderr}`);
    console.log(`  ${project}: ${key} saved`);
  }
}

const rl = createInterface({ input: process.stdin, output: process.stdout });
const databaseInput = await rl.question("Paste the TiDB connection string (starts with mysql://): ");
rl.close();

const databaseUrl = await prepareDatabase(databaseInput);
console.log("Database reached. Saving settings to Vercel...");

// A fresh secret for production, shared by both services.
const jwt = { INTERNAL_SERVICE_JWT_SECRET: randomBytes(32).toString("hex") };

push("bookworm-ai", {
  ...need(ai, "GROQ_API_KEY", "GROQ_MODEL_NAME", "GEMINI_API_KEY"),
  ...(ai.QDRANT_URL ? need(ai, "QDRANT_URL", "QDRANT_API_KEY") : {}),
  ...jwt,
  LLM_PROVIDER: "groq",
  ENV: "production",
});
push("bookworm", {
  ...need(
    front,
    "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY",
    "CLERK_SECRET_KEY",
    "NEXT_PUBLIC_CLERK_SIGN_IN_URL",
    "NEXT_PUBLIC_CLERK_SIGN_UP_URL",
    "NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL",
    "NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL",
  ),
  ...jwt,
  DATABASE_URL: databaseUrl,
  AGENTIC_SERVICE_URL: AI_URL,
});
console.log("Done. Tell Claude it is finished, and the deploy can start.");
