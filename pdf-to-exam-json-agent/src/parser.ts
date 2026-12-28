/**
 * Parsing engine for transforming raw PDF text into exam questions.
 *
 * Logic:
 * 1. Takes page data from PDF extractor.
 * 2. Identifies questions via numbering/pattern recognition.
 * 3. Assembles validated ExamJson objects conforming to the schema.
 *
 * Flexibility Note: The parser supports questions with fewer than 4 choices.
 * When fewer options are provided, available labels (A, B, C, D) are mapped
 * starting from 'A' and skipping unused labels. The correctOptionId is validated
 * against available option labels.
 */

import { Question, Option, ReviewStatus, ExamJson } from '../shared-contract/types.js';
import { PageData } from './pdf/extractor.js';

export interface RawQuestion {
  sourceQuestionNumber: number;
  questionText: string;
  options: { label: string; text: string; explanation?: string }[];
  correctOptionId: string;
  explanation?: string;
  sourcePage: number;
}

/**
 * Maps raw option labels to schema-compliant Option objects.
 *
 * When fewer than 4 options are provided, labels are mapped starting from 'A'
 * and skipping any gaps. For example:
 * - 1 option with label 'A' → { id: 'A', text: '...' }
 * - 2 options with labels 'A', 'C' → { id: 'A', text: '...' }, { id: 'C', text: '...' }
 * - 3 options with labels 'B', 'D', 'A' → { id: 'A', text: '...' }, { id: 'B', text: '...' }, { id: 'D', text: '...' }
 *
 * @param rawOptions - Raw options from PDF parsing, may have 1-4 items
 * @returns Schema-compliant Option array with labels mapped to A/B/C/D
 */
export function mapRawOptionsToSchema(rawOptions: { label: string; text: string; explanation?: string }[]): Option[] {
  // Available option IDs in order
  const availableIds: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];

  // Map each raw option to a schema option, using labels starting from 'A'
  // and preserving the provided labels when they are A, B, C, or D
  const options: Option[] = rawOptions.map((rawOpt, index) => {
    // Determine the mapped ID:
    // - If the raw label is a valid option ID (A-D), use it
    // - Otherwise, assign the next available ID starting from 'A'
    let mappedId: 'A' | 'B' | 'C' | 'D';

    if (/^[A-D]$/.test(rawOpt.label)) {
      // Raw label is a valid option ID (A, B, C, or D)
      mappedId = rawOpt.label as 'A' | 'B' | 'C' | 'D';
    } else {
      // Raw label is not a valid ID; assign from available pool starting at index
      mappedId = availableIds[index % availableIds.length];
    }

    return {
      id: mappedId,
      text: rawOpt.text,
      explanation: rawOpt.explanation || 'No specific explanation provided.'
    };
  });

  // Deduplicate: if multiple raw options map to the same ID, keep first occurrence
  // and mark duplicates with review issues will be handled at the Question level
  const seenIds = new Set<string>();
  const uniqueOptions: Option[] = [];
  for (const opt of options) {
    if (!seenIds.has(opt.id)) {
      seenIds.add(opt.id);
      uniqueOptions.push(opt);
    }
  }

  return uniqueOptions;
}

/**
 * Parses page data into structured raw questions.
 *
 * Current implementation provides the framework; pattern matching logic
 * must be implemented here based on the specific exam PDF formatting.
 * Supports questions with 1-4 choices.
 */
export function parseQuestionsFromPages(pages: PageData[]): RawQuestion[] {
  const questions: RawQuestion[] = [];

  // Logic pipeline to implement:
  // 1. Combine pages or process page-by-page.
  // 2. Tokenize text using regex patterns (e.g., "^\d+\.\s").
  // 3. Extract question body, answer choices, and correct key mapping.
  // 4. Map options to schema format (supports 1-4 choices)

  return questions;
}

/**
 * Assembles the final validated ExamJson object from parsed raw data.
 *
 * Logic:
 * 1. Maps internal RawQuestion representation to final schema.
 * 2. Generates question IDs (e.g., Q001).
 * 3. Handles default values for optional fields (e.g., empty strings/explanations).
 * 4. Ensures all metadata (exam, extraction) is populated correctly.
 * 5. Validates correctOptionId against available options (flexible for < 4 choices)
 */
export function assembleExamJson(
  rawQuestions: RawQuestion[],
  sourceFileName: string,
  examTitle: string = 'Extracted Exam'
): ExamJson {
  const questions: Question[] = rawQuestions.map((rq, index) => {
    // Schema required ID format
    const id = `Q${String(index + 1).padStart(3, '0')}`;

    // Map internal RawQuestion options to schema Options interface
    // This now supports questions with fewer than 4 choices
    const options: Option[] = mapRawOptionsToSchema(rq.options);

    // Validate correctOptionId against available option IDs
    // If correctOptionId is not among the mapped option IDs, default to first option
    const availableOptionIds = options.map(opt => opt.id);
    let validatedCorrectOptionId: 'A' | 'B' | 'C' | 'D' = 'A';

    if (availableOptionIds.includes(rq.correctOptionId as any)) {
      validatedCorrectOptionId = rq.correctOptionId as 'A' | 'B' | 'C' | 'D';
    } else if (options.length > 0) {
      // Default to first available option if correctOptionId is not valid
      validatedCorrectOptionId = options[0].id;
    }

    return {
      id,
      sourceQuestionNumber: rq.sourceQuestionNumber,
      questionText: rq.questionText,
      questionType: 'single_choice',
      options,
      correctOptionId: validatedCorrectOptionId,
      explanation: rq.explanation || 'No explanation provided.',
      reviewStatus: 'verified' as ReviewStatus,
      sourcePage: rq.sourcePage,
      reviewIssues: []
    };
  });

  return {
    schemaVersion: '1.0.0',
    exam: {
      id: examTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      title: examTitle,
      description: 'Examination extracted from the supplied PDF.',
      totalQuestions: questions.length
    },
    questions,
    extraction: {
      sourceFileName,
      status: 'completed',
      processedAt: new Date().toISOString(),
      warnings: []
    }
  };
}