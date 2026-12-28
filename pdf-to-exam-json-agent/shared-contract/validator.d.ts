/**
 * Hard-coded JSON Schema validator for PDF-to-Exam JSON agent.
 *
 * This validates the output JSON strictly against the schema embedded in this file,
 * without reading external schema files at runtime. All schema rules are baked in
 * to provide compile-time type safety and runtime validation.
 */
import { ExamJson } from './types.js';
export interface ValidationResult {
    isValid: boolean;
    schemaErrors: string[];
    crossFieldErrors: string[];
    get allErrors(): string[];
}
/**
 * Validates the raw JSON data against the schema using Ajv.
 * Returns an array of human-readable error messages if validation fails.
 */
export declare function validateExamJson(data: unknown): string[];
/**
 * Performs cross-field validation beyond JSON Schema constraints.
 *
 * Checks include:
 * - Consistency of exam.totalQuestions with questions array length
 * - Uniqueness of question IDs
 * - Valid option ID enumeration
 * - Correctness of correctOptionId reference
 * - Proper integer constraints for sourceQuestionNumber and sourcePage
 */
export declare function validateExamJsonCrossFields(data: ExamJson): string[];
/**
 * Performs complete validation of ExamJson including schema and cross-field validation.
 * Returns a structured result with all error details.
 */
export declare function validateExamJsonComplete(data: unknown): ValidationResult;
//# sourceMappingURL=validator.d.ts.map