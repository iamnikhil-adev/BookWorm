# 🔁 App/workflows

### LangGraph graphs that make every AI answer earn its place.

| | |
|---|---|
| Workflows | **5** |
| With a validate → repair loop | **3** (MCQ, study plan, syllabus) |
| Repair attempts per answer | **at most 1** |
| Framework | LangGraph `StateGraph` |

Only features with real multi-step logic get a graph here. Contract checks (Pydantic) live in [`App/agents/`](../agents/). A workflow adds the next question on top: *is this actually good, and can it be fixed?*

## The shared pattern

```mermaid
flowchart LR
    IN([Request]) --> G[Generate<br/>agent + LLM]
    G --> V{Validate quality}
    V -- clean --> OUT([Return])
    V -- issues --> R[Repair once<br/>with the issue list] --> OUT
```

The repair edge is bounded to **one** attempt, so a stubborn answer can never loop or run up the bill.

## The five workflows

| File | Graph | What "quality" means here |
|---|---|---|
| `syllabus_workflow.py` | parse → validate → repair once | No empty units, placeholder names, unparsed raw lines or duplicate topics. Repair runs against the original PDF text. |
| `mcq_workflow.py` | generate → validate → repair once | No repeated concepts, no lopsided difficulty mix, no lazy explanations. |
| `study_plan_workflow.py` | generate → validate → repair once | Every topic covered, days in order, revision days present. |
| `notes_workflow.py` | retrieve → generate | Pulls passages from the student's reference PDFs first (best effort), then writes notes. |
| `reference_material_workflow.py` | extract → index | Extract text, then chunk and embed into Qdrant. A failed extraction is reported, not hidden. |

### Syllabus

```mermaid
flowchart LR
    P[PDF text] --> PA[Parse into<br/>subjects · units · topics] --> V{Empty units?<br/>Placeholders?<br/>Duplicates?}
    V -- no --> OK([Syllabus JSON])
    V -- yes --> R[Repair against<br/>the original text] --> OK
```

`main.py` calls this workflow's `run_pdf_analysis`. `App/agents/syllabus_agent.py`'s `run_syllabus_parse` is kept only for tests and scripts that want a raw single-shot parse without the quality loop.

### Notes

```mermaid
flowchart LR
    T[Topic] --> RT[Retrieve from Qdrant<br/>if the student added PDFs] --> G[Generate notes] --> OK([Notes JSON])
```

Retrieval is one inline step before generation rather than its own node, and it never blocks: with no reference PDFs, notes come straight from the syllabus context.

### Reference material

```mermaid
flowchart LR
    F[Uploaded PDF] --> X[Extract<br/>pdfplumber → PyMuPDF] --> I[Index<br/>1,000-char chunks] --> OK([Chunks indexed])
```

Call `run_reference_ingestion()` once per file. Files for the same `syllabus_id` share one Qdrant collection, with metadata saying which file each chunk came from.

## History

MCQ, study plan and syllabus parsing were once plain function calls; an earlier single-node `StateGraph` wrapper was removed because it added boilerplate without behaviour. They came back here only once each had a real second node: a quality check with a real conditional repair edge.

The AI Tutor chat (`tutor_workflow.py`) and Numericals (`numericals_workflow.py`) were removed from the product, along with their agents and prompts.
