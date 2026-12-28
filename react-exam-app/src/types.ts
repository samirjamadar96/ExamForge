/**
 * TypeScript types derived from exam.schema.json (JSON Schema Draft 2020-12)
 * These types provide compile-time safety for the React application and agent.
 */

export type SchemaVersion = `0.0.0` | `1.0.0`;

export interface ExamMetadata {
  id: string;
  title: string;
  description: string | null;
  totalQuestions: number;
}

export interface Option {
  id: 'A' | 'B' | 'C' | 'D';
  text: string;
  explanation: string | null;
}

export type ReviewStatus = 'verified' | 'needs_review';

export interface Question {
  id: string;
  sourceQuestionNumber: number | null;
  questionText: string;
  questionType: 'single_choice';
  options: Option[];
  correctOptionId: 'A' | 'B' | 'C' | 'D';
  explanation: string | null;
  reviewStatus: ReviewStatus;
  sourcePage: number | null;
  reviewIssues: string[];
}

export type ExtractionStatus = 'completed' | 'completed_with_warnings';

export interface ExtractionMetadata {
  sourceFileName: string;
  status: ExtractionStatus;
  processedAt: string; // ISO 8601 date-time
  warnings: string[];
}

export interface ExamJson {
  schemaVersion: SchemaVersion;
  exam: ExamMetadata;
  questions: Question[];
  extraction: ExtractionMetadata;
}

// Attempt state (runtime state, not part of the JSON)
export interface AttemptState {
  questionOrder: string[]; // Shuffled question IDs
  answersByQuestionId: Record<string, string | null>;
  flaggedQuestionIds: string[];
  currentQuestionId: string;
  status: 'in_progress' | 'submitted';
  hasReachedFinish?: boolean; // Tracks if user has ever been on the final question
}

// Result categories
export type AnswerStatus = 'correct' | 'incorrect' | 'unanswered';

export interface QuestionResult {
  questionId: string;
  selectedOptionId: string | null;
  correctOptionId: string;
  answerStatus: AnswerStatus;
}

export interface ResultsSummary {
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  percentage: number;
}

export type ResultFilter = 'all' | 'correct' | 'incorrect' | 'flagged' | 'unanswered';