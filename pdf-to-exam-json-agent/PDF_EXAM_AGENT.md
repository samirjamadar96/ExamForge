# PDF-to-Exam JSON Agent — Claude Code Instructions

## Mission

Build a reliable PDF-to-JSON conversion agent/workflow. Given an exam-question PDF, the agent must extract the exam questions and produce a JSON file that conforms **exactly** to the schema hardcoded in this instruction document.

**Schema adherence is a hard requirement.** The schema below is permanent and must be treated as the single source of truth. The user will provide only the PDF at runtime. Never ask for, search for, or depend on a sample JSON file or an external schema file. Do not redesign, simplify, rename, omit, or add fields.

The agent must prioritize extraction accuracy, answer-key fidelity, traceability to the PDF, duplicate detection, and machine-valid JSON.

---

## 1. Inputs and outputs

### Input

- `input.pdf` — the source exam PDF. Its actual filename may vary.

The PDF is the only required user-supplied input. If no PDF is present, ask the user to provide one. Do not ask for a sample JSON, schema file, or previously generated output.

### Required output

- One valid JSON file, normally named `<exam-slug>.json`.
- Save it in the requested output directory, or the working directory if none is specified.
- The JSON file must be parseable and must pass structural validation against the hardcoded schema in this document.

The agent may create temporary extraction/intermediate files while processing, but the final deliverable is the JSON file.

---

## 2. Schema is authoritative

Do not infer the schema at runtime. Implement the fixed contract below directly in the agent's source code and validator. This contract is embedded here and must not be changed unless the user explicitly requests a schema migration.

The fixed output format is:

```json
{
  "schemaVersion": "1.0.0",
  "exam": {
    "id": "exam-sample-001",
    "title": "Exam Heist Practice Questions",
    "description": "Practice examination extracted from the supplied PDF.",
    "totalQuestions": 1
  },
  "questions": [
    {
      "id": "Q018",
      "sourceQuestionNumber": 18,
      "questionText": "Question text...",
      "questionType": "single_choice",
      "options": [
        {
          "id": "A",
          "text": "Option text...",
          "explanation": "Option-specific explanation..."
        }
      ],
      "correctOptionId": "B",
      "explanation": "Overall explanation...",
      "reviewStatus": "verified",
      "sourcePage": 5,
      "reviewIssues": []
    }
  ],
  "extraction": {
    "sourceFileName": "exam-questions.pdf",
    "status": "completed",
    "processedAt": "2026-12-25T00:00:00Z",
    "warnings": []
  }
}
```

This is the fixed output contract. It is not an example to be dynamically inferred or replaced. The agent must emit this exact structure on every run.

### Hardcoding requirement

Implement this contract directly in the agent (for example, as a typed model plus a strict JSON Schema validator committed with the source code). The schema must be available even when the input folder contains only a PDF.

- Do not include `sample-exam.json` in the runtime input requirements.
- Do not scan the folder for a JSON file to infer structure.
- Do not ask the user to upload a schema.
- Do not let an LLM dynamically invent or modify the output keys.
- Build the final JSON through typed models or an explicit field whitelist.
- Configure validation to reject unknown properties at every object level (`additionalProperties: false`).
- Keep the schema definition and validation tests in the project repository so every run uses the same contract.

### Field rules

| Field | Rule |
|---|---|
| `schemaVersion` | Use the fixed schema version `1.0.0`. |
| `exam.id` | Create a stable, URL-friendly identifier based on the exam title. |
| `exam.title` | Extract the exam/certification title from the PDF. |
| `exam.description` | Concise description of the source exam. |
| `exam.totalQuestions` | Number of question objects actually included in `questions`. |
| `questions[].id` | Sequential unique ID in the form `Q001`, `Q002`, etc. Use three-digit zero padding. |
| `sourceQuestionNumber` | Original question number printed in the PDF. Do not replace it with the generated array index. |
| `questionText` | Complete question stem, including relevant scenario details. Exclude the question number and option text. |
| `questionType` | Use the fixed value `single_choice`. |
| `options[].id` | Original option label (`A`, `B`, `C`, `D`, etc.). |
| `options[].text` | Full option text, preserving its meaning and qualifiers. |
| `options[].explanation` | Explanation for that specific option, when present in the PDF. |
| `correctOptionId` | The option label identified as correct by the PDF's answer key. |
| `explanation` | Overall explanation/rationale for the correct answer, when present. |
| `reviewStatus` | Use only the fixed values defined in this document. In the reference workflow: `verified` or `needs_review`. |
| `sourcePage` | Physical PDF page number where the question begins. Use 1-based PDF page numbering. |
| `reviewIssues` | Array of concise, actionable extraction or source-quality issues. Use `[]` when none. |
| `extraction.sourceFileName` | Exact source PDF filename. |
| `extraction.status` | Use `completed` when all detected questions have been processed. If the run cannot complete, do not falsely claim success: use `partial` and explain the limitation in `extraction.warnings`. |
| `extraction.processedAt` | ISO 8601 timestamp, preferably UTC, e.g. `2026-12-26T12:30:00Z`. |
| `extraction.warnings` | Array of document-level warnings. Use `[]` when none. |

---

## 3. PDF extraction workflow

Process the PDF systematically. Do not rely on a few snippets or the first pages only.

### Step 1 — Inspect the PDF

- Determine the total page count.
- Identify the exam title, certification name, and any stated total question count.
- Identify the question numbering pattern.
- Identify how answer keys and explanations are laid out.
- Determine whether questions/options/explanations continue across page breaks.
- Check whether the PDF contains selectable text, scanned pages, or a mixture.

### Step 2 — Extract all pages

- Extract the entire PDF, not just pages that appear to contain questions.
- Preserve physical page numbers during extraction.
- If text extraction is incomplete, garbled, or out of reading order, inspect the rendered page image/OCR for the affected page.
- Use page images to resolve column ordering, split options, overlapping text, symbols, and page-break continuation.

### Step 3 — Segment each question

For every source question, identify:
1. The original question number.
2. The complete question stem.
3. Every answer option and its original label.
4. The answer key (`Answer: X`, `Final Answer: X`, or equivalent).
5. The explanation for each option, if available.
6. The overall explanation/rationale.
7. The physical PDF page where the question starts.

### Step 4 — Normalize text carefully

- Join lines that are clearly part of the same sentence.
- Repair line-break hyphenation only when the intended word is unambiguous.
- Preserve punctuation, numbers, technical names, code identifiers, API names, and important qualifiers.
- Preserve the original meaning. Do not rewrite the question to make it easier or more polished.
- Remove only extraction artefacts such as duplicated headers, page labels, and broken layout fragments.

---

## 4. Review status policy

Use only the hardcoded status values defined by this document.

### `verified`

Use only when all of the following are true:
- The complete question stem is readable.
- All options are captured.
- The answer key is clearly present and maps to an existing option.
- The relevant explanation is captured without material ambiguity.
- The source page is known.
- No unresolved extraction or answer-key conflict affects the question.

### `needs_review`

Use when any material issue exists:
- Missing or unreadable question text.
- Missing, malformed, or ambiguous option.
- Missing or conflicting answer key.
- Answer label does not exist among the options.
- Source explanation contradicts the answer key.
- OCR/layout uncertainty may have changed the meaning.
- Duplicate/near-duplicate reveals inconsistent answers or explanations.

---

## 5. Duplicate detection

Compare all extracted questions across the complete set:
- Exact duplicate: same question stem and same options
- Near duplicate: same underlying scenario with minor wording changes
- Reordered duplicate: same stem and options, different labels/order
- Answer-key conflict: duplicates have different correct options

For duplicates:
- Keep both source questions unless explicitly requested to deduplicate
- Add a review issue to each affected question
- Set `reviewStatus` to `needs_review` for questions with material conflicts
- Record document-level warning in `extraction.warnings`

---

## 6. JSON generation and validation

The agent must validate the final file programmatically.

### Required validation checks

1. JSON parses successfully
2. Root keys exactly match the hardcoded schema
3. Required fields are present
4. No unsupported extra fields exist
5. Data types match the hardcoded schema
6. `exam.totalQuestions` equals `questions.length`
7. Every question ID is unique
8. Every `sourceQuestionNumber` is numeric
9. Every question has expected `questionType`
10. Every question has required options
11. Option IDs are unique within a question
12. `correctOptionId` matches one of that question's option IDs
13. Every option has an `explanation` field of required type
14. Every question has an `explanation` field of required type
15. `reviewStatus` is an allowed enum value
16. `reviewIssues` is an array of strings
17. `sourcePage` is a valid 1-based page number
18. `extraction.sourceFileName` matches the actual input filename
19. `extraction.processedAt` is a valid ISO 8601 timestamp
20. Duplicate detection has been completed

---