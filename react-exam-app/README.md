# ExamForge — React Exam Simulation & Review Web App

ExamForge is a modern, responsive, and robust web application built with React, TypeScript, and Tailwind CSS designed for loading, reviewing, and simulating exams from standardized JSON format files. It features automated schema validation, custom question selection (presets or custom ranges), question shuffling, interactive exam taking with time tracking, smooth micro-animations, and detailed score reporting with PDF export capabilities.

---

## 🏗️ Architecture & Tech Stack

- **Frontend Framework**: React 19 (`react`, `react-dom`) with TypeScript.
- **Styling**: Tailwind CSS for a consistent, clean, and modern light-themed UI.
- **Validation**: AJV (Another JSON Schema Validator) with support for JSON Schema Draft-2020-12 to ensure loaded exam files strictly adhere to the required schema.
- **PDF Export**: jsPDF & jspdf-autotable for generating clean, formatted PDF reports of exam reviews and results.
- **Build Tool**: Vite for fast bundling and hot module replacement (HMR).

---

## 🔄 Ecosystem Integration

This application is part of the ExamPoint ecosystem:

### Generate Exam JSON from PDF

If you have a PDF exam file and need to convert it to the required JSON format, use the **PDF-to-Exam JSON Agent**:

- **Location**: `../pdf-to-exam-json-agent/`
- **Purpose**: Converts PDF documents to validated JSON files (schema v1.0.0)
- **Usage**: See the [PDF-to-Exam JSON Agent README](../pdf-to-exam-json-agent/README.md) for detailed instructions

The output from the Agent is a JSON file that this React app will validate and load automatically.

---

## 🎨 System Architecture & Data Flow

```mermaid
graph TD
    User([User / Browser]) -->|1. Upload JSON File| ImportComp[ExamImport Component]
    
    subgraph Validation & Processing Phase
        ImportComp -->|2. Validate Schema| AJV[AJV Validator & JSON Schema]
        AJV -->|Schema Invalid| ErrorState[Show Validation Error Alert]
        AJV -->|Schema Valid| ReviewCheck{Contains 'needs_review'?}
        
        ReviewCheck -->|Yes| ModalReview[Needs Review Alert Modal]
        ModalReview -->|Include / Exclude| ConfigModal[Question Range Selection Modal]
        ReviewCheck -->|No| ConfigModal
        
        ConfigModal -->|Apply Presets / Range| Shuffler[Fisher-Yates Shuffle Engine]
    end

    subgraph Simulation & State Management Phase
        Shuffler -->|Filtered & Randomised Questions| AppState[App Component State]
        AppState -->|Load Active Session| ExamComp[ExamView Component]
        ExamComp -->|User Input & Time Tracking| ExamComp
    end

    subgraph Reporting Phase
        ExamComp -->|Complete & Submit| ResultComp[Results Component]
        ResultComp -->|Export Revision PDF| PDFGen[PDF Generator Utility - jsPDF + autoTable]
        PDFGen -->|Download| FileOut([PDF Summary File])
    end
```

### Component Flow Overview

```mermaid
flowchart LR
    subgraph Presentation Layer
        App[App Controller]
        ExamImport[ExamImport]
        ExamView[ExamView]
        Results[Results]
    end

    subgraph Logic & Engine Layer
        SchemaVal[AJV Schema Validator]
        Shuffle[Fisher-Yates Shuffler]
        PDFEng[jsPDF Generator]
    end

    App --> ExamImport
    ExamImport --> SchemaVal
    ExamImport --> Shuffle
    App --> ExamView
    App --> Results
    Results --> PDFEng
```

---

## 📋 Exam JSON Schema Requirements

**The JSON schema is version 1.0.0 and is enforced by both the Agent and this React App.**

To ensure smooth loading and validation, your exam JSON files must conform to the following structure:

```json
{
  "schemaVersion": "1.0.0",
  "exam": {
    "id": "exam-sample-001",
    "title": "Exam Title",
    "description": "Description of the exam",
    "totalQuestions": 1
  },
  "questions": [
    {
      "id": "Q001",
      "sourceQuestionNumber": 1,
      "questionText": "Question text...",
      "questionType": "single_choice",
      "options": [
        { "id": "A", "text": "Option text...", "explanation": "Explanation..." }
      ],
      "correctOptionId": "B",
      "explanation": "Overall explanation...",
      "reviewStatus": "verified",
      "sourcePage": 1,
      "reviewIssues": []
    }
  ],
  "extraction": {
    "sourceFileName": "source.pdf",
    "status": "completed",
    "processedAt": "2026-12-25T00:00:00Z",
    "warnings": []
  }
}
```

### Field Definitions

| Field | Type | Description |
|-------|------|-------------|
| `schemaVersion` | string | Must be `"1.0.0"` |
| `exam.id` | string | URL-friendly exam identifier |
| `exam.title` | string | Exam/certification title |
| `exam.description` | string | Concise description of the source exam |
| `exam.totalQuestions` | number | Number of questions in `questions` array |
| `questions[].id` | string | Unique question ID |
| `questions[].sourceQuestionNumber` | number | Original question number from PDF |
| `questions[].questionText` | string | Complete question stem |
| `questions[].questionType` | string | Must be `"single_choice"` |
| `questions[].options[]` | array | Exactly 4 options of type A/B/C/D |
| `questions[].correctOptionId` | string | The correct answer (A, B, C, or D) |
| `questions[].explanation` | string | Rationale for correct answer |
| `questions[].reviewStatus` | string | Either `"verified"` or `"needs_review"` |
| `questions[].sourcePage` | number | 1-based PDF page number |
| `questions[].reviewIssues` | array | List of any review issues |
| `extraction.sourceFileName` | string | Original PDF filename |
| `extraction.status` | string | Either `"completed"` or `"partial"` |
| `extraction.processedAt` | string | ISO 8601 timestamp |
| `extraction.warnings` | array | List of extraction warnings |

---

## 🚀 Getting Started & Usage Instructions

### Prerequisites
- **Node.js** (v18+ LTS or v20+ recommended) — verify with `node --version`
- **npm** (v9+ recommended) — verify with `npm --version`

#### For Developers: Quick Start for New Contributors

If you're a new developer starting from a fresh clone:

```bash
# 1. Verify your Node.js version (should show v18.x or higher)
node --version

# 2. Install all dependencies
npm install

# 3. Start the development server
npm run dev
```

The app will launch at <http://localhost:5177/>. If port 5177 is in use, Vite will automatically use the next available port.

#### Project Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Starts Vite development server with HMR |
| `npm run build` | Creates production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run code quality checks (oxlint) |
| `npm run test` | Run all tests with vitest |
| `npm run test:watch` | Run tests in watch mode |

### 1. Installation

Clone the repository and install dependencies:

```bash
git clone <your-public-github-repo-url>
cd react-exam-app
npm install
```

### 2. Running Locally

Start the development server:

```bash
npm run dev
```

Open your browser and navigate to:
```text
http://localhost:5177/
```

### 3. How to Use the App

#### Quick Start: Try Demo Exam

1. **Try Demo Exam**:
   - Click the **"Try Demo Exam"** button on the home screen to instantly load a 3-question general knowledge sample. This lets you experience the full exam flow without preparing your own JSON file first.

#### Full Workflow

2. **Import Exam JSON** (using your own file):
   - Click on the **"Select JSON file"** button on the home screen.
   - Choose a valid exam JSON file (you can find samples in the `samples/` folder).
   - The app will validate the JSON structure automatically. If any questions are flagged with `needs_review`, a non-blocking dialog will prompt you whether to exclude them or include them with a review tag.

3. **Configure Exam Session**:
   - Once loaded, a configuration popup will display the total number of questions available.
   - Select how many questions you want in your exam session using quick preset buttons (**25**, **50**, **75**) or choose **Custom** to specify a custom start and end question number range.
   - The app will automatically apply a **Fisher-Yates shuffle** to randomize question order before starting.

4. **Take the Exam**:
   - Answer questions sequentially or navigate between them using the exam interface.
   - Timer tracks your progress.

5. **Take Notes (Optional)**:
   - Flag questions for later review by clicking the **"Flag for Review"** button on any question.
   - Access the **Flagged Questions Drawer** to view a list of flagged questions with previews.
   - Click **"Review Flagged"** to enter sequential review mode (full page view) with "Next Flagged" and "Prev Flagged" navigation.
   - During review mode, use the **"Unflag Question"** button to remove a question from the flagged list.
   - When all flagged questions are unflagged, the review mode shows an empty state with navigation disabled.

6. **Review & Export**:
   - View your detailed score summary upon completion.
   - Click **"Export Assessment Report PDF"** to download a formatted PDF copy of the exam review and explanations.

---

## 🧪 Testing

```bash
npm run test           # Run all tests
npm run test:watch     # Watch mode
```

---

## 📦 Building for Production

To create an optimized production build:

```bash
npm run build
```

The compiled output will be generated in the `dist/` directory.

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).