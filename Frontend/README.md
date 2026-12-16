<div align="center">

<img src="../docs/screenshots/dashboard-light.webp" alt="BookWorm dashboard" width="860" />

# BookWorm · Frontend

### The Next.js app students use, and the API layer behind it.

[![Next.js](https://img.shields.io/badge/Next.js-15.5-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind](https://img.shields.io/badge/Tailwind-3-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Clerk](https://img.shields.io/badge/Auth-Clerk-6C47FF?logo=clerk&logoColor=white)](https://clerk.com)
[![Vitest](https://img.shields.io/badge/Vitest-63_passing-6E9F18?logo=vitest&logoColor=white)](#-testing)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

</div>

---

This folder is both the **website** and the **backend API**. Route handlers under `src/app/api/` check who you are, validate the request, serve from MySQL when the answer is already cached, and only call the Python [AgenticService](../AgenticService/) when real AI work is needed.

## 📊 At a glance

| | Count |
|---|---:|
| Pages | **14** |
| API route handlers | **17** |
| Components | **31** |
| MySQL tables (auto-created) | **11** |
| Vitest tests | **63** |
| Lines of TypeScript | **~7,500** |

## 🗺️ Pages

```mermaid
flowchart LR
    L[Landing] --> SI[Sign in / Sign up]
    SI --> D[🏠 Dashboard]
    D --> T[🌳 Tree]
    D --> P[📅 Plan]
    D --> PR[📈 Progress]
    D --> UP[📄 Upload]
    D --> RF[📚 Sources]
    T --> ST[📝 Study topic<br/>Notes · Quiz]
    D --> PF[👤 Profile]
```

| Route | What it shows | Signed in? |
|---|---|:-:|
| `/` | Landing page with the crawling worm | |
| `/sign-in`, `/sign-up` | Clerk sign-in | |
| `/dashboard` | Today's goal, revisions due, weak spots, subject shelf | ✅ |
| `/tree` | Syllabus as a branching topic tree | ✅ |
| `/study/[topicId]` | Notes and quiz for one topic | ✅ |
| `/plan` | Day-by-day plan up to the exam date | ✅ |
| `/progress` | Mastery per topic, grouped by subject | ✅ |
| `/upload` | Drop a syllabus PDF | ✅ |
| `/reference` | Add textbook or lecture PDFs | ✅ |
| `/profile` | Name, course, university | ✅ |
| `/contact`, `/privacy`, `/terms` | Info pages | |

<table>
  <tr>
    <td width="50%"><img src="../docs/screenshots/tree-light.webp" alt="Topic tree" /><p align="center"><b>/tree</b></p></td>
    <td width="50%"><img src="../docs/screenshots/quiz-dark.webp" alt="Quiz in dark mode" /><p align="center"><b>/study/[topicId]</b>, quiz tab, dark mode</p></td>
  </tr>
  <tr>
    <td><img src="../docs/screenshots/plan-light.webp" alt="Study plan" /><p align="center"><b>/plan</b></p></td>
    <td><img src="../docs/screenshots/upload-light.webp" alt="Upload page" /><p align="center"><b>/upload</b></p></td>
  </tr>
</table>

## 🔌 How a request flows

```mermaid
flowchart TD
    B[Browser] --> MW[middleware.ts<br/>Clerk protects app + API routes]
    MW --> H[withApiHandler]
    H --> A{Signed in?}
    A -- no --> E401[401]
    A -- yes --> RL{Under rate limit?}
    RL -- no --> E429[429 + Retry-After]
    RL -- yes --> Z[Zod validation + ownership check]
    Z --> C{In MySQL cache?}
    C -- yes --> OK[Return cached JSON]
    C -- no --> AG[agentic.ts → AgenticService<br/>signed 60s JWT]
    AG --> SAVE[Save to MySQL] --> OK
```

## 🧩 API routes

| Method | Route | Purpose | Rate bucket |
|---|---|---|---|
| `POST` | `/api/upload` | Parse a syllabus PDF | generation |
| `GET` | `/api/upload/latest` | Your most recent syllabus | read |
| `GET` `POST` | `/api/reference` | List or add reference PDFs | read / generation |
| `POST` | `/api/notes/generate` | Notes for a topic (cache first) | generation |
| `GET` `DELETE` | `/api/notes/[topicId]` | Read or clear saved notes | read / write |
| `POST` | `/api/mcq/generate` | MCQ set for a topic (cache first) | generation |
| `GET` `DELETE` | `/api/mcq/[topicId]` | Read or clear a saved set | read / write |
| `GET` | `/api/mcq/suggested-difficulty` | Difficulty based on your past answers | read |
| `POST` | `/api/attempts/submit` | Record an answer, update mastery | write |
| `POST` | `/api/plan/generate` | Study plan for an exam date | generation |
| `GET` | `/api/progress` | Mastery per topic | read |
| `GET` | `/api/revision` | Topics due for revision | read |
| `GET` | `/api/analytics/dashboard` | Streak, goals, weak spots | read |
| `GET` `POST` | `/api/goals/daily` | Daily question goal | read / write |
| `GET` `POST` | `/api/goals/weekly` | Weekly topic goal | read / write |
| `GET` `POST` | `/api/profile` | Your profile | read / write |
| `GET` | `/api/health` | Liveness check (public) | none |

| Bucket | Requests per minute, per user |
|---|---:|
| generation | 15 |
| write | 30 |
| read | 60 |

PDF uploads are capped at **4 MB** (Vercel rejects bodies over 4.5 MB).

## 🗄️ Database

`initDb()` in `src/lib/db.ts` creates and migrates every table on the first request, so a fresh database needs no SQL.

```mermaid
erDiagram
    syllabi ||--o{ notes : "has"
    syllabi ||--o{ mcq_sets : "has"
    syllabi ||--o{ study_plans : "has"
    syllabi ||--o{ reference_materials : "has"
    syllabi ||--o{ attempts : "scopes"
    attempts }o--|| topic_mastery : "rolls up into"
    topic_mastery ||--|| revision_schedule : "sets next review"
    syllabi ||--o{ daily_goals : "tracks"
    syllabi ||--o{ weekly_goals : "tracks"
    user_profile ||--o{ syllabi : "uploads"
```

## 🎨 Design system

Every colour is a CSS variable, so light and dark mode never need a `dark:` class.

| Token | Light | Dark | Used for |
|---|---|---|---|
| `page` | `#F7F3FF` | `#130E21` | Background |
| `cloth` | `#D1C0F8` | `#523A94` | Big lilac blocks, the splash |
| `primary` | `#5838A4` | `#CBB8FF` | Buttons, links |
| `accent` | `#CE321E` | `#FF8264` | The worm, one highlight per view |
| `ink` | `#241642` | `#F2ECFF` | Text |

Type: **Yeseva One** for display, **Figtree** for text, **Geist Mono** for code. Motion respects `prefers-reduced-motion` everywhere.

**Splash screen.** On the first load of a tab, the worm draws itself, "BookWorm" wipes in, and a hole opens onto the page (`components/Splash.tsx`, styles in `globals.css`). It's pure CSS, so it clears itself even if JavaScript fails.

<p align="center"><img src="../docs/screenshots/splash.webp" alt="Splash animation" width="560" /></p>

## 🗂️ Structure

```text
Frontend/
├── src/
│   ├── app/
│   │   ├── (auth)/           Sign in and sign up
│   │   ├── (dashboard)/      Signed-in pages, each with a loading.tsx
│   │   ├── api/              17 route handlers
│   │   ├── layout.tsx        Fonts, theme, Clerk, splash
│   │   └── globals.css       Tokens, splash, topic tree, motion
│   ├── components/           Hero, TopicTree, MCQQuiz, NotesView, Worm, Splash…
│   ├── lib/                  db, apiHandler, rateLimit, serviceAuth, env, agentic
│   ├── types/                Shared data contracts
│   ├── middleware.ts         Clerk route protection
│   └── instrumentation.ts    Fails fast on bad env vars at boot
├── tailwind.config.ts
└── vitest.config.ts
```

## 🚀 Run it

```bash
npm install
cp .env.local.example .env.local   # fill in Clerk, DATABASE_URL, AGENTIC_SERVICE_URL, JWT secret
npm run dev                        # http://localhost:3000
```

| Variable | Required | Notes |
|---|:-:|---|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | ✅ | From the Clerk dashboard |
| `CLERK_SECRET_KEY` | ✅ | From the Clerk dashboard |
| `DATABASE_URL` | ✅ | `mysql://user:pass@host:port/db` |
| `DB_SSL_CA` | | CA certificate for managed MySQL |
| `AGENTIC_SERVICE_URL` | ✅ | `http://localhost:8000` locally |
| `INTERNAL_SERVICE_JWT_SECRET` | ✅ | 32+ characters, same value as AgenticService |

The app checks these at startup and refuses to boot with a clear message if one is missing.

## 🧪 Testing

| Command | What it runs |
|---|---|
| `npm run lint` | ESLint (Next.js rules) |
| `npm test` | 63 Vitest tests across 9 files |
| `npm run test:coverage` | Coverage for `lib/` and `app/api/` |
| `npm run build` | Production build |

## ☁️ Deploy

Import this folder into Vercel with **Root Directory = `Frontend`**, add the variables above, and deploy. Full guide: [../docs/DEPLOYMENT.md](../docs/DEPLOYMENT.md).

## 📄 License

[MIT](LICENSE) © 2026 Nikhil Chandwani
