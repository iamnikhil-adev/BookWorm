<div align="center">

<img src="docs/screenshots/splash.webp" alt="BookWorm splash: the worm draws itself, the name wipes in, then a hole opens onto the app" width="720" />

# BookWorm

### Feed it your syllabus. Get notes, quizzes and a day-by-day plan up to your exam.

[![Next.js](https://img.shields.io/badge/Next.js-15.5-000000?logo=nextdotjs&logoColor=white)](Frontend/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](Frontend/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](Frontend/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Python_3.12%2B-009688?logo=fastapi&logoColor=white)](AgenticService/)
[![LangGraph](https://img.shields.io/badge/LangGraph-agents-1C3C3C?logo=langchain&logoColor=white)](AgenticService/App/workflows/)
[![Tests](https://img.shields.io/badge/tests-107_passing-2EA44F)](#-quality-at-a-glance)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

[What it does](#-what-it-does) · [Screenshots](#-a-look-inside) · [How it works](#-how-it-works) · [Numbers](#-by-the-numbers) · [Run it](#-run-it-locally) · [Deploy](#-deploy-for-free)

</div>

---

Six subjects. Thirty units. One PDF nobody ever explains. **BookWorm** reads the syllabus your university gave you and turns it into a study system: a topic tree, structured notes, practice MCQs, spaced revision and a plan that counts down to exam day.

It's built for semester-based university courses, with Indian engineering curricula such as **SPPU, Mumbai University, VTU, GTU and Anna University** in mind. It runs entirely on free tiers.

## ✨ What it does

| | Feature | What you get |
|:-:|---|---|
| 📄 | **Syllabus parsing** | Drop in a PDF and get subjects, units, topics and subtopics in seconds. |
| 🌳 | **Topic tree** | Your whole syllabus as branches, one subject at a time. |
| 📝 | **AI notes** | Sections, formulas, "remember" boxes and a summary for any topic. |
| ❓ | **MCQ practice** | Easy, Medium, Hard or Mixed, with an explanation for every answer. |
| 📚 | **Your own sources** | Add textbook chapters or lecture PDFs, and generation leans on them (RAG). |
| 📅 | **Study plan** | Learn, revise, mock-test and rest days laid out up to your exam date. |
| 📈 | **Progress and revision** | Mastery per topic, weak spots, overdue revisions, streaks, daily and weekly goals. |
| 🌗 | **Light and dark** | A lilac theme with a dark twin, and a wormhole transition between them. |

## 📸 A look inside

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/landing-light.webp" alt="Landing page" /><p align="center"><b>Landing.</b> Feed it your syllabus.</p></td>
    <td width="50%"><img src="docs/screenshots/dashboard-light.webp" alt="Dashboard with today's goal, revisions due and weak spots" /><p align="center"><b>Dashboard.</b> Today's goal, revisions due and weak spots.</p></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/tree-light.webp" alt="Topic tree of a syllabus" /><p align="center"><b>Topic tree.</b> Subject → unit → topic → subtopic.</p></td>
    <td><img src="docs/screenshots/notes-light.webp" alt="Generated notes on AVL trees" /><p align="center"><b>Notes.</b> Sections, formulas and key points.</p></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/quiz-light.webp" alt="MCQ quiz with explanation" /><p align="center"><b>Quiz.</b> Instant feedback with the reasoning.</p></td>
    <td><img src="docs/screenshots/plan-light.webp" alt="Day-by-day study plan" /><p align="center"><b>Study plan.</b> A countdown to exam day.</p></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/progress-light.webp" alt="Progress page with mastery per topic" /><p align="center"><b>Progress.</b> Mastery for every topic.</p></td>
    <td><img src="docs/screenshots/reference-light.webp" alt="Reference material upload" /><p align="center"><b>Sources.</b> Your own PDFs, indexed for RAG.</p></td>
  </tr>
</table>

<details>
<summary><b>🌙 Dark mode</b> (click to expand)</summary>
<br />
<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/landing-dark.webp" alt="Landing page, dark" /></td>
    <td width="50%"><img src="docs/screenshots/dashboard-dark.webp" alt="Dashboard, dark" /></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/tree-dark.webp" alt="Topic tree, dark" /></td>
    <td><img src="docs/screenshots/notes-dark.webp" alt="Notes, dark" /></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/quiz-dark.webp" alt="Quiz, dark" /></td>
    <td><img src="docs/screenshots/plan-dark.webp" alt="Study plan, dark" /></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/progress-dark.webp" alt="Progress, dark" /></td>
    <td><img src="docs/screenshots/reference-dark.webp" alt="Sources, dark" /></td>
  </tr>
</table>
</details>

<sub>Screenshots use a sample SPPU Semester 4 syllabus (DSA, DBMS and Computer Networks).</sub>

## 🧭 How it works

### The student's journey

```mermaid
flowchart LR
    A([📄 Upload syllabus PDF]) --> B[🌳 Topic tree]
    B --> C[📝 Notes per topic]
    B --> D[❓ MCQ quiz]
    R([📚 Add reference PDFs]) -.->|grounds| C
    R -.->|grounds| D
    D --> E[📈 Mastery score]
    E --> F[🔁 Spaced revision]
    E --> G[🎯 Goals and streak]
    B --> H[📅 Study plan to exam date]
    F --> D
```

### System architecture

The browser only ever talks to Next.js. Route handlers check the Clerk session, serve from the MySQL cache when they can, and call the Python service with a short-lived signed JWT when they can't.

```mermaid
flowchart TD
    U((Student)) --> UI[Next.js 15 App Router<br/>React 19 · Tailwind]
    UI --> API[Route handlers /api/*]
    API --> CK{{Clerk auth}}
    API --> RL{{Rate limit + Zod validation}}
    API <--> DB[(MySQL / TiDB<br/>11 tables)]
    API -->|HS256 JWT, 60s| SVC[FastAPI AgenticService]
    SVC --> PDF[pdfplumber · PyMuPDF]
    SVC --> WF[LangGraph workflows]
    WF --> LLM[Groq Llama 3.3 70B<br/>or Google Gemini]
    WF --> RAG[Retriever]
    RAG --> EMB[gemini-embedding-001<br/>768 dims]
    RAG <--> VDB[(Qdrant)]
```

### What happens when you open a topic

```mermaid
sequenceDiagram
    autonumber
    actor S as Student
    participant N as Next.js API
    participant D as MySQL
    participant A as AgenticService
    participant Q as Qdrant
    participant L as LLM
    S->>N: Generate notes for "AVL Trees"
    N->>N: Check Clerk session and syllabus ownership
    N->>D: Cached notes for this topic?
    alt Cache hit
        D-->>N: Saved copy
    else Cache miss
        N->>A: POST /agent/generate-notes (signed JWT)
        A->>Q: Find passages from your reference PDFs
        Q-->>A: Top matches (if any)
        A->>L: Prompt with syllabus + passages
        L-->>A: Structured notes (JSON)
        A->>A: Pydantic contract check
        A-->>N: Notes
        N->>D: Save for next time
    end
    N-->>S: Notes in about 20 to 30 s, instant after that
```

### Every AI answer gets a second look

MCQs, study plans and syllabus parsing run through a **generate → validate → repair once** loop, so a lazy or lopsided answer gets fixed before you see it. More in [`AgenticService/App/workflows`](AgenticService/App/workflows/).

```mermaid
flowchart LR
    G[Generate] --> V{Quality check}
    V -->|Looks good| OK([Return])
    V -->|Issues found| R[Repair, one attempt] --> OK
```

## 📊 By the numbers

| Metric | Count |
|---|---:|
| App pages | **14** |
| API route handlers | **17** |
| AI endpoints in AgenticService | **5** (+ `/health`) |
| LangGraph workflows | **5** |
| UI components | **31** |
| Database tables, created automatically | **11** |
| Frontend tests (Vitest) | **63** |
| Backend tests (pytest) | **44** |
| TypeScript lines | **~7,500** |
| Python lines | **~3,200** |
| Monthly hosting cost | **₹0** |

### Limits that keep it free

| Guard | Value |
|---|---|
| Largest PDF upload | 4 MB |
| AI generation calls | 20 per minute |
| PDF ingestion calls | 10 per minute |
| LLM retries | 3 |
| Reference PDF chunks | 1,000 characters, 150 overlap |
| Service-to-service token lifetime | 60 seconds |

## 🧰 Tech stack

| Layer | Tools |
|---|---|
| Frontend | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Framer Motion |
| Auth | Clerk |
| Data | MySQL (TiDB Cloud on the free plan), `mysql2`, Zod |
| AI service | Python, FastAPI, Uvicorn, Pydantic |
| Orchestration | LangChain, LangGraph |
| Models | Groq (`llama-3.3-70b-versatile`), Google Gemini |
| Retrieval | Gemini embeddings, Qdrant |
| PDFs | pdfplumber, PyMuPDF |
| Testing | Vitest, Testing Library, pytest |
| Hosting | Vercel (both services), Render as an alternative |

## 🗂️ Project structure

```text
BookWorm/
├── Frontend/                 Next.js app and its API routes      → see Frontend/README.md
│   └── src/
│       ├── app/              Pages, loading states and /api/* handlers
│       ├── components/       UI: topic tree, quiz, notes, splash, worm
│       └── lib/              Database, auth, rate limits, service client
├── AgenticService/           FastAPI AI service                   → see AgenticService/README.md
│   └── App/
│       ├── agents/           Prompts, contracts and validation
│       ├── workflows/        LangGraph generate → validate → repair
│       ├── services/         LLM, PDF and RAG
│       └── prompts/          Prompt templates (Markdown)
├── docs/                     Architecture, API, deployment and user guide
│   └── screenshots/          The images in this README
├── setup-windows.ps1         One-time Windows setup
└── render.yaml               Optional Render config for the AI service
```

## 🚀 Run it locally

**You need:** Node.js 20+, Python 3.12 or 3.13, a MySQL-compatible database (the free TiDB Cloud one works), a Clerk app, and Groq and Gemini API keys.

```mermaid
flowchart LR
    S1[1 · Clone] --> S2[2 · Run setup] --> S3[3 · Fill in .env files] --> S4[4 · Start AI service :8000] --> S5[5 · Start web app :3000]
```

**Windows (PowerShell)**

```powershell
# one time: Python venv, both installs, starter env files
powershell -ExecutionPolicy Bypass -File .\setup-windows.ps1

# window 1
cd AgenticService
.\.venv\Scripts\python.exe -m uvicorn main:app --port 8000

# window 2
cd Frontend
npm run dev
```

**macOS / Linux**

```bash
cd AgenticService && python3 -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt && cp .env.example .env
uvicorn main:app --port 8000

# in another terminal
cd Frontend && npm install && cp .env.local.example .env.local
npm run dev
```

Open http://localhost:3000. The AI service reports `"status":"ok"` at http://localhost:8000/health.

### Key settings

| Variable | Where | What it's for |
|---|---|---|
| `GROQ_API_KEY`, `GEMINI_API_KEY` | AgenticService | Text generation and embeddings |
| `LLM_PROVIDER` | AgenticService | `groq` or `gemini` |
| `QDRANT_URL`, `QDRANT_API_KEY` | AgenticService | Reference PDFs (optional) |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | Frontend | Sign-in |
| `DATABASE_URL` | Frontend | `mysql://…` connection string |
| `AGENTIC_SERVICE_URL` | Frontend | Where the AI service runs |
| `INTERNAL_SERVICE_JWT_SECRET` | **Both, identical** | Signs every call between the two |

Never commit `.env` files or keys.

## ☁️ Deploy for free

| Part | Host |
|---|---|
| `Frontend/` | Vercel Hobby |
| `AgenticService/` | Vercel Hobby (or Render via `render.yaml`) |
| Database | TiDB Cloud Starter |
| Vectors | Qdrant Cloud free tier (optional) |

Step by step: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## ✅ Quality at a glance

```bash
cd Frontend && npm run lint && npm test     # ESLint + 63 Vitest tests
cd AgenticService && pytest -q              # 44 pytest tests
```

## 📖 More docs

| Doc | What's in it |
|---|---|
| [Frontend/README.md](Frontend/README.md) | Pages, API routes, design tokens, database |
| [AgenticService/README.md](AgenticService/README.md) | Endpoints, agents, RAG, security |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Deeper design notes |
| [docs/API.md](docs/API.md) | Request and response shapes |
| [docs/USER_GUIDE.md](docs/USER_GUIDE.md) | Using BookWorm as a student |

> **A note on AI:** notes, questions and plans are study aids. Check important answers against your lectures and prescribed textbooks.

## 👤 Author

Built by **Nikhil Chandwani**.

- LinkedIn: https://www.linkedin.com/in/nikhil-chandwani/
- Instagram: https://www.instagram.com/i.am.nikhil._/
- Email: chandwani.n.m@gmail.com

## 📄 License

Released under the [MIT License](LICENSE).

<div align="center"><sub>🐛 BookWorm · study with structure, practise with purpose, prepare with a plan.</sub></div>
