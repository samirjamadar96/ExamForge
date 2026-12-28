/**
 * TypeScript types derived from exam.schema.json (JSON Schema Draft 2020-12)
 * These types provide compile-time safety for the PDF-to-Exam JSON agent and consumers.
 *
 * This is the authoritative schema contract - do not modify without schema versioning.
 */
export type SchemaVersion = '1.0.0';
export interface ExamMetadata {
    id: string;
    title: string;
    description: string;
    totalQuestions: number;
}
export interface Option {
    id: 'A' | 'B' | 'C' | 'D';
    text: string;
    explanation: string;
}
export type ReviewStatus = 'verified' | 'needs_review';
export interface Question {
    id: string;
    sourceQuestionNumber: number;
    questionText: string;
    questionType: 'single_choice';
    options: Option[];
    correctOptionId: 'A' | 'B' | 'C' | 'D';
    explanation: string;
    reviewStatus: ReviewStatus;
    sourcePage: number;
    reviewIssues: string[];
}
export type ExtractionStatus = 'completed' | 'partial';
export interface ExtractionMetadata {
    sourceFileName: string;
    status: ExtractionStatus;
    processedAt: string;
    warnings: string[];
}
export interface ExamJson {
    schemaVersion: SchemaVersion;
    exam: ExamMetadata;
    questions: Question[];
    extraction: ExtractionMetadata;
}
//# sourceMappingURL=types.d.ts.map