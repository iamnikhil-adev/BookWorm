# BookWorm

<p align="center">
  <strong>Turn your university syllabus into a structured, trackable study system.</strong>
  <br />
  Upload a syllabus, organise it into topics, prepare with generated notes and MCQs, and plan your revision around your exam date.
</p>

<p align="center">
  <em>Built for semester-based university courses, with Indian engineering curricula such as SPPU, VTU and Mumbai University in mind.</em>
</p>

---

## Overview

**BookWorm** is a syllabus-first study platform designed to make exam preparation more organised and measurable. Instead of treating a subject as one large block of material, BookWorm breaks a syllabus into units and topics, then connects preparation activities and progress to that structure.

The intended workflow is simple:

1. Upload a university syllabus PDF.
2. Extract its units and topics into a structured subject outline.
3. Generate topic-focused study notes and practice MCQs.
4. Add reference PDFs, such as textbook chapters or lecture material, for retrieval-grounded generation.
5. Build a day-by-day study plan around the exam date.
6. Track topic mastery, identify weaker areas and keep daily study goals visible.

The project is being developed around semester-based curricula, but its underlying syllabus-processing and study-planning approach is not limited to a particular university.

> **Repository status:** BookWorm is currently under active development. The repository is being pushed in stages; the current `main` branch contains part of the Python AgenticService, while the frontend and remaining application modules are still being added. The feature descriptions below describe the product scope and intended workflow, not a claim that every feature is runnable from the current repository snapshot.

## Product capabilities

### Syllabus organisation
- Upload a syllabus in PDF format.
- Extract syllabus content and structure it into subjects, units and individual topics.
- Keep generated study material and progress associated with the relevant syllabus and topic.

### Topic-based study material
- Generate notes on demand for an individual topic.
- Include syllabus context in generation so the output stays aligned with the course outline.
- Optionally ground generation in reference material uploaded for that syllabus.

### MCQ practice
- Generate topic-specific multiple-choice questions.
- Choose **Easy**, **Medium**, **Hard** or **Mixed** difficulty.
- Use question attempts as a signal for topic-level progress and revision priorities.

### Reference-material grounding
- Add textbook chapters, lecture PDFs or other subject reference documents.
- Process and index the uploaded material for retrieval.
- Retrieve relevant passages to provide additional context when generating notes and MCQs.

### Exam-oriented study planning
- Create a day-by-day preparation plan using the syllabus and exam date.
- Allocate time for topic coverage, revision and mock-test sessions.

### Progress and study goals
- Track practice performance at topic level.
- Surface weaker topics that may need more attention.
- Set daily question-count and weekly topic-completion goals.
- Use streaks and progress summaries to make consistency visible.

## How the AI is used

BookWorm is an **AI-powered application**. AI is part of the product's runtime functionality; it is not presented as a substitute for checking academic material.

- **Syllabus analysis:** a configured language model interprets extracted syllabus text and returns structured syllabus data.
- **Notes and MCQs:** language models generate topic-focused learning material and practice questions.
- **Study plans:** a language model helps organise syllabus coverage around the exam date.
- **Reference-material RAG:** uploaded PDFs are processed, split into chunks, embedded and stored in a vector database. Relevant chunks can then be retrieved as context for generation.

### Model providers

The backend supports switching the text-generation provider through `LLM_PROVIDER`:

| Provider | Configuration |
| --- | --- |
| Groq | Configurable model; the current code default is `llama-3.3-70b-versatile` |
| Google Gemini | Configurable Gemini text-generation model |
| Anthropic | Configurable Claude model |

**Embeddings are separate from text generation.** The current backend configuration uses Google's `gemini-embedding-001` embedding model for reference-material retrieval, so a Gemini API key is required for that RAG feature even when another provider is selected for text generation.

### Accuracy and academic responsibility

Generated notes, questions and study plans are aids to learning, not authoritative university material. Model outputs can contain mistakes, omit details or misinterpret a syllabus. Check important explanations and answers against your official syllabus, lectures and prescribed textbooks. Retrieval grounding can improve relevance to supplied sources, but it does not guarantee correctness.

## System architecture

The planned application is split into two services:

- **Frontend — Next.js:** the user interface and application API layer. API routes handle authentication, validation, persistence and caching, then call the internal Python service when AI processing is needed.
- **AgenticService — Python/FastAPI:** the AI-processing layer. It handles PDF extraction, syllabus analysis, notes and MCQ generation, study-plan generation and reference-material ingestion.

The browser is not intended to call the Python AgenticService directly. Requests pass through the Next.js API layer.

```mermaid
flowchart TD
    U[Student] --> UI[Next.js application]
    UI --> API[Next.js API routes]
    API --> AUTH[Authentication and validation]
    AUTH --> DB[(MySQL)]
    API -->|Cache miss / AI task| SVC[Python FastAPI AgenticService]
    SVC --> PDF[PDF extraction]
    SVC --> WF[LangGraph workflows]
    WF --> LLM[Configured LLM provider]
    WF --> RAG[Retrieval pipeline]
    RAG --> EMB[Gemini embeddings]
    RAG --> VDB[(Qdrant vector store)]
    SVC --> API
    API --> UI
```

## Technology

The intended application stack includes:

| Layer | Technologies |
| --- | --- |
| Frontend | Next.js App Router, React, TypeScript |
| UI | Tailwind CSS, shadcn/ui, Framer Motion |
| Authentication | Clerk |
| Frontend validation and data access | Zod, `mysql2` |
| Backend API | Python, FastAPI, Uvicorn, Pydantic |
| AI orchestration | LangChain, LangGraph |
| Text generation | Groq, Google Gemini or Anthropic |
| Embeddings | Google Gemini Embedding API |
| Vector search | Qdrant |
| PDF processing | pdfplumber, PyMuPDF |
| Database | MySQL |
| Frontend deployment target | Vercel |
| Backend deployment target | Render |

Provider models, deployment availability and free-tier limits can change. Check the relevant provider's current documentation before deploying.

## Repository layout

The repository is being populated incrementally. The intended high-level layout is:

```text
BookWorm/
├── Frontend/                 # Next.js UI and API routes
│   └── src/
│       ├── app/              # Pages and API handlers
│       ├── components/       # UI components
│       └── lib/              # Database, service and auth helpers
├── AgenticService/           # Python / FastAPI AI service
│   └── App/
│       ├── agents/           # Prompts, contracts and validation
│       ├── workflows/        # LangGraph workflows
│       └── services/         # LLM, PDF and RAG services
├── docs/                     # Project and deployment documentation
└── render.yaml               # Backend deployment configuration
```

The layout above describes the intended project structure; not all of these directories are present in the current branch yet.

## Local development

The complete local setup instructions will be added once the frontend and remaining backend modules have been pushed. The current Python service depends on workflow, core and service modules that are not all present in the current repository snapshot, so a complete end-to-end startup cannot yet be reproduced from this branch alone.

When the full source is available, the expected development setup will require:

- Node.js and npm for the Next.js application.
- Python and pip for the FastAPI service.
- A MySQL database.
- API credentials for the selected text-generation provider.
- A Gemini API key for reference-material embeddings.
- Qdrant Cloud credentials for persistent hosted vector storage, or local embedded Qdrant for development.

Environment templates are provided in the service directories as they become available. Never commit real API keys, database credentials, JWT secrets or other environment secrets.

## Deployment

The planned deployment separates the frontend and backend:

| Component | Deployment target |
| --- | --- |
| Next.js frontend and API routes | Vercel |
| Python AgenticService | Render |
| Relational database | Aiven MySQL |
| Persistent vector storage | Qdrant Cloud |

For production, configure the service-to-service JWT secret on both services and restrict the Python service's allowed origins. If using a host with ephemeral local storage, configure a hosted Qdrant instance so indexed reference material survives restarts and redeployments.

Free-tier availability, quotas, sleeping behaviour and resource limits are controlled by the providers and may change.

## Testing

Test commands and CI instructions will be documented after the frontend and backend test suites are present in the repository. The intended checks include:

- Frontend tests and a production build.
- Python unit and API tests with pytest.
- TypeScript type checking.
- Validation of the syllabus, notes, MCQ and study-plan workflows.

## Roadmap

- [ ] Push the remaining AgenticService modules.
- [ ] Push the Next.js frontend and API routes.
- [ ] Add architecture, API, user-guide and deployment documentation.
- [ ] Add representative application screenshots.
- [ ] Verify local setup from a clean clone.
- [ ] Run the frontend and backend test suites.
- [ ] Publish a tagged release when the application is ready.

## Author

**Nikhil Chandwani**

BookWorm is developed and maintained as an individual project.

## License

No license file is currently present in this repository. Until a license is added, the source code is not granted an open-source license; standard copyright restrictions apply. Do not assume permission to reuse, modify or redistribute it.

---

<p align="center">
  <sub>BookWorm — study with structure, practise with purpose, and prepare with a plan.</sub>
</p>
