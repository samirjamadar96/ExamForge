# PDF-to-Exam JSON Agent

An automated CLI agent for extracting exam questions from PDF documents and generating structured, validated JSON conforming to schema version **1.0.0**.

## Overview

This agent transforms static PDF exam files into machine-readable JSON with:
- Strict schema validation (enforced programmatically, no external dependencies)
- Traceable metadata (source pages, original question numbers, processed timestamps)
- Duplicate detection and review status assignment
- Comprehensive cross-field validation

## Directory Structure

```
pdf-to-exam-json-agent/
├── PDF_EXAM_AGENT.md            # Agent instructions and canonical schema
├── README.md                    # This file
├── package.json                 # Dependencies and scripts
├── vitest.config.ts             # Test configuration
├── tsconfig.json                # TypeScript configuration
├── shared-contract/
│   ├── types.ts                 # TypeScript interfaces (canonical types)
│   ├── schema.json              # JSON Schema Draft 2020-12 (canonical contract)
│   └── validator.ts             # Hardcoded Ajv-based validator
├── src/
│   ├── cli.ts                   # Command-line interface
│   ├── parser.ts                # Question parsing engine
│   └── pdf/
│       └── extractor.ts         # PDF text extraction utilities
└── tests/
    └── agent.test.ts            # Validation unit tests
```

## Installation

```bash
npm install
```

## Usage

### Option 1: CLI Agent (Recommended for automated local extraction)

```bash
npx ts-node src/cli.ts <input.pdf> [-o <output.json>]
```

### Option 2: Direct Chatbot Prompt (No local setup required)

If you prefer not to run the CLI agent, you can use the standalone chatbot prompt:
- **[View or Copy Chatbot Prompt](PROMPT.md)**
- Simply copy the prompt from `PROMPT.md` and paste it into any LLM chatbot (such as Claude) along with your exam PDF.

### Arguments (CLI)

- `<input.pdf>` (required): Path to the source PDF file
- `-o, --output <file>`: Output JSON file path (defaults to `<filename>.json`)

### Output

Generates a JSON file that strictly adheres to the 1.0.0 schema:

```json
{
  "schemaVersion": "1.0.0",
  "exam": { "id": "exam-name", "title": "...", "description": "...", "totalQuestions": N },
  "questions": [{ "id": "Q001", "sourceQuestionNumber": 1, ... }],
  "extraction": { "sourceFileName": "source.pdf", "status": "completed", "processedAt": "...", "warnings": [] }
}
```

## Development

### Testing

```bash
npm run test           # Run all tests
npm run test:watch     # Watch mode
```

### Building

```bash
npm run build
```

## Schema

The schema is hardcoded in `shared-contract/validator.ts` using Ajv. No external schema files are required at runtime.

---

For more information on how to generate exam JSON, see the [React Exam App](../react-exam-app/README.md).