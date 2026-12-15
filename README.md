# BookWorm

<p align="center">
  <strong>Turn your university syllabus into a structured, trackable study system.</strong>
  <br />
  Upload a syllabus, organise it into topics, prepare with AI-generated notes and MCQs, and plan revision around your exam date.
</p>

<p align="center">
  Built for semester-based university courses, with Indian engineering curricula such as SPPU, VTU and Mumbai University in mind.
</p>

---

## Screenshots

<p align="center">
  <img src="docs/screenshots/landing-page.webp" alt="BookWorm landing page" width="900" />
  <br />
  <em>Landing page — syllabus-first study platform</em>
</p>

<p align="center">
  <img src="docs/screenshots/dashboard.webp" alt="BookWorm student dashboard" width="900" />
  <br />
  <em>Dashboard — syllabus overview, study goals and progress at a glance</em>
</p>

<p align="center">
  <img src="docs/screenshots/topic-tree.webp" alt="BookWorm interactive topic tree" width="900" />
  <br />
  <em>Topic tree — a visual breakdown of subjects, units and topics</em>
</p>

---

## Overview

**BookWorm** is an AI-powered study platform that brings syllabus organisation, personalised learning material, practice and revision planning into one workflow.

Rather than treating a subject as one large block of material, BookWorm breaks a syllabus into units and topics. Students can then prepare topic by topic, practise with generated questions, use their own reference material and track their progress as exams approach.

### The study workflow

1. Upload a university syllabus in PDF format.
2. Extract its units and topics into a structured subject outline.
3. Generate topic-focused study notes and practice MCQs.
4. Add textbook chapters, lecture notes and other reference PDFs for retrieval-grounded generation.
5. Build a day-by-day study plan around the exam date.
6. Track topic mastery, identify weaker areas and keep daily study goals visible.

## Features

### Syllabus organisation
- Upload syllabus PDFs and extract their academic structure.
- Organise subjects into units and individual topics.
- Keep study material and progress connected to the relevant topic.

### AI-generated study material
- Generate focused notes for individual syllabus topics.
- Use syllabus context to keep generated material aligned with the course outline.
- Create explanations and revision material on demand.

### MCQ practice
- Generate topic-specific multiple-choice questions.
- Practise at **Easy**, **Medium**, **Hard** or **Mixed** difficulty.
- Use question attempts and performance to guide revision.

### Reference-material RAG
- Add textbook chapters, lecture PDFs and other subject resources.
- Extract, chunk and index reference documents.
- Retrieve relevant passages to provide additional context for notes and MCQ generation.

### Exam-oriented study planning
- Create a day-by-day preparation plan based on the syllabus and exam date.
- Organise topic coverage, revision and mock-test sessions.
- Keep preparation focused on the time available before the exam.

### Progress and study goals
- Track practice performance at topic level.
- Identify weaker topics that need more attention.
- Set daily question-count and weekly topic-completion goals.
- Use streaks and progress summaries to build consistent study habits.

## AI and retrieval architecture

BookWorm combines language-model workflows with retrieval-augmented generation (RAG) to support syllabus analysis, learning-material generation and reference-based study.

- **Syllabus analysis:** a language model interprets extracted syllabus text and structures it into subjects, units and topics.
- **Notes and MCQs:** topic context is used to generate focused learning material and practice questions.
- **Study planning:** the syllabus and exam date inform a structured preparation plan.
- **Reference retrieval:** uploaded PDFs are processed into chunks, embedded and stored in a vector database. Relevant passages can be retrieved and supplied as context during generation.

### Model providers

The backend supports configurable text-generation providers through `LLM_PROVIDER`:

| Provider | Configuration |
| --- | --- |
| Groq | Configurable model; default model: `llama-3.3-70b-versatile` |
| Google Gemini | Configurable Gemini text-generation model |
| Alt | Configurable model |

Embeddings are handled separately from text generation. The reference-material retrieval pipeline uses Google's `gemini-embedding-001` embedding model.

> **Academic note:** AI-generated notes, questions and study plans are learning aids. Always verify important explanations and answers against official syllabi, lectures and prescribed textbooks. Retrieval grounding improves relevance to supplied sources but does not guarantee correctness.

## System architecture

The application is organised into two main services:

- **Frontend — Next.js:** provides the user interface and application API layer. API routes handle authentication, validation, persistence and caching, and communicate with the Python service for AI processing.
- **AgenticService — Python/FastAPI:** handles PDF extraction, syllabus analysis, notes and MCQ generation, study-plan generation and reference-material ingestion.

The browser communicates through the Next.js API layer rather than calling the Python AgenticService directly.

```mermaid
flowchart TD
    U[Student] --> UI[Next.js application]
    UI --> API[Next.js API routes]
    API --> AUTH[Authentication and validation]
    AUTH --> DB[(MySQL)]
    API -->|AI processing| SVC[Python FastAPI AgenticService]
    SVC --> PDF[PDF extraction]
    SVC --> WF[LangGraph workflows]
    WF --> LLM[Configured LLM provider]
    WF --> RAG[Retrieval pipeline]
    RAG --> EMB[Gemini embeddings]
    RAG --> VDB[(Qdrant vector store)]
    SVC --> API
    API --> UI
```

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | Next.js App Router, React, TypeScript |
| UI | Tailwind CSS, shadcn/ui, Framer Motion |
| Authentication | Clerk |
| Validation and data access | Zod, `mysql2` |
| Backend API | Python, FastAPI, Uvicorn, Pydantic |
| AI orchestration | LangChain, LangGraph |
| Text generation | Groq, Google Gemini, Alt |
| Embeddings | Google Gemini Embedding API |
| Vector search | Qdrant |
| PDF processing | pdfplumber, PyMuPDF |
| Database | MySQL |
| Deployment | Vercel, Render |

## Project structure

```text
BookWorm/
├── Frontend/                 # Next.js application and API routes
│   └── src/
│       ├── app/              # Pages and API handlers
│       ├── components/       # Reusable UI components
│       └── lib/              # Database, service and auth helpers
├── AgenticService/           # Python / FastAPI AI service
│   └── App/
│       ├── agents/           # Prompts, contracts and validation
│       ├── workflows/        # LangGraph workflows
│       └── services/         # LLM, PDF and RAG services
├── docs/
│   └── screenshots/          # README product screenshots
└── render.yaml               # Backend deployment configuration
```

## Local setup

BookWorm uses a Next.js frontend and a Python FastAPI service. Running the complete application requires Node.js, Python, MySQL and the relevant provider credentials.

### Backend environment

Create an environment file for the AgenticService and configure the provider and service settings. The available options are documented in `AgenticService/.env.example`.

Common configuration values include:

- `LLM_PROVIDER` and the API key for the selected text-generation provider.
- `GEMINI_API_KEY` for reference-material embeddings.
- `QDRANT_URL` and `QDRANT_API_KEY` when using hosted Qdrant.
- `INTERNAL_SERVICE_JWT_SECRET` for authenticated communication between the frontend and backend.
- `ALLOWED_ORIGINS` for the frontend origin.

Install the Python dependencies from the AgenticService requirements file, then start the FastAPI application using the project's entry point.

### Frontend environment

Install the frontend dependencies and configure the database, authentication and internal-service environment variables in the frontend environment file. Start the Next.js development server using the package scripts.

Never commit API keys, database credentials, JWT secrets or other environment secrets.

### Running on Windows

You need Node.js 20 or newer, and Python 3.13 or 3.12. Newer Python versions (3.14, 3.15) can't install some of the packages yet. The free cloud database and sign-in service the live site uses work locally too, so you don't need to install MySQL.

1. First time only: in PowerShell, from the project folder, run `powershell -ExecutionPolicy Bypass -File .\setup-windows.ps1`. It creates the Python environment, installs both apps and writes starter env files.
2. Fill in `AgenticService\.env` (at least `GROQ_API_KEY`, `GEMINI_API_KEY` and `INTERNAL_SERVICE_JWT_SECRET`) and `Frontend\.env.local` (Clerk keys, `DATABASE_URL`, `AGENTIC_SERVICE_URL=http://localhost:8000` and the same `INTERNAL_SERVICE_JWT_SECRET`).
3. Start the backend in one PowerShell window:
   ```powershell
   cd AgenticService
   .\.venv\Scripts\python.exe -m uvicorn main:app --port 8000
   ```
4. Start the frontend in a second window:
   ```powershell
   cd Frontend
   npm run dev
   ```
5. Open http://localhost:3000. To check the backend, open http://localhost:8000/health. It should report `"status":"ok"`.

## Deployment

The application architecture supports a separated frontend and backend deployment:

| Component | Deployment platform |
| --- | --- |
| Next.js frontend and API routes | Vercel |
| Python AgenticService | Render |
| Relational database | MySQL |
| Persistent vector storage | Qdrant Cloud |

For hosted environments, configure the service-to-service JWT secret on both services, set the permitted frontend origins and use persistent vector storage when the hosting environment has ephemeral disk.

## Author

**Nikhil Chandwani**

BookWorm is an individual project.

---

<p align="center">
  <sub>BookWorm — study with structure, practise with purpose, and prepare with a plan.</sub>
</p>
