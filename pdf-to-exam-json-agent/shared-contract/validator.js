/**
 * Hard-coded JSON Schema validator for PDF-to-Exam JSON agent.
 *
 * This validates the output JSON strictly against the schema embedded in this file,
 * without reading external schema files at runtime. All schema rules are baked in
 * to provide compile-time type safety and runtime validation.
 */
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
// Create Ajv validator instance with strict mode for fail-safe validation
const ajv = new Ajv({
    allErrors: true,
    strict: false
});
addFormats(ajv);
// The schema definition embedded directly in code (no external file needed at runtime)
const schema = {
    $id: 'pdf-to-exam-json-1.0.0',
    type: 'object',
    additionalProperties: false,
    required: ['schemaVersion', 'exam', 'questions', 'extraction'],
    properties: {
        schemaVersion: {
            type: 'string',
            pattern: '^1\\.0\\.0$'
        },
        exam: {
            type: 'object',
            additionalProperties: false,
            required: ['id', 'title', 'description', 'totalQuestions'],
            properties: {
                id: { type: 'string', minLength: 1 },
                title: { type: 'string', minLength: 1 },
                description: { type: 'string' },
                totalQuestions: { type: 'integer', minimum: 0 }
            }
        },
        questions: {
            type: 'array',
            items: {
                type: 'object',
                additionalProperties: false,
                required: ['id', 'sourceQuestionNumber', 'questionText', 'questionType', 'options', 'correctOptionId', 'explanation', 'reviewStatus', 'sourcePage', 'reviewIssues'],
                properties: {
                    id: { type: 'string', minLength: 1 },
                    sourceQuestionNumber: { type: 'integer' },
                    questionText: { type: 'string', minLength: 1 },
                    questionType: { type: 'string', enum: ['single_choice'] },
                    options: {
                        type: 'array',
                        minItems: 4,
                        maxItems: 4,
                        items: {
                            type: 'object',
                            additionalProperties: false,
                            required: ['id', 'text', 'explanation'],
                            properties: {
                                id: { type: 'string', enum: ['A', 'B', 'C', 'D'] },
                                text: { type: 'string', minLength: 1 },
                                explanation: { type: 'string' }
                            }
                        }
                    },
                    correctOptionId: { type: 'string', enum: ['A', 'B', 'C', 'D'] },
                    explanation: { type: 'string' },
                    reviewStatus: { type: 'string', enum: ['verified', 'needs_review'] },
                    sourcePage: { type: 'integer', minimum: 1 },
                    reviewIssues: {
                        type: 'array',
                        items: { type: 'string' }
                    }
                }
            }
        },
        extraction: {
            type: 'object',
            additionalProperties: false,
            required: ['sourceFileName', 'status', 'processedAt', 'warnings'],
            properties: {
                sourceFileName: { type: 'string', minLength: 1 },
                status: { type: 'string', enum: ['completed', 'partial'] },
                processedAt: { type: 'string', format: 'date-time' },
                warnings: {
                    type: 'array',
                    items: { type: 'string' }
                }
            }
        }
    }
};
const validateSchema = ajv.compile(schema);
/**
 * Validates the raw JSON data against the schema using Ajv.
 * Returns an array of human-readable error messages if validation fails.
 */
export function validateExamJson(data) {
    const valid = validateSchema(data);
    if (!valid && validateSchema.errors) {
        return validateSchema.errors.map(e => `${e.instancePath} ${e.message}`).filter(Boolean);
    }
    return [];
}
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
export function validateExamJsonCrossFields(data) {
    const errors = [];
    // Rule: totalQuestions must equal the actual number of questions in the array
    if (data.exam.totalQuestions !== data.questions.length) {
        errors.push(`exam.totalQuestions (${data.exam.totalQuestions}) != questions.length (${data.questions.length})`);
    }
    // Rule: All question IDs must be unique
    const ids = data.questions.map(q => q.id);
    const uniqueIds = new Set(ids);
    if (ids.length !== uniqueIds.size) {
        errors.push('Duplicate question IDs found');
    }
    // Iterate through questions for per-question validation
    for (const q of data.questions) {
        // 3a. sourceQuestionNumber must be an integer
        if (typeof q.sourceQuestionNumber !== 'number' || !Number.isInteger(q.sourceQuestionNumber)) {
            errors.push(`Question ${q.id}: sourceQuestionNumber must be integer`);
        }
        // 3b. questionType must be 'single_choice'
        if (q.questionType !== 'single_choice') {
            errors.push(`Question ${q.id}: questionType must be 'single_choice'`);
        }
        // 3c. options must exist and have exactly 4 items
        if (!q.options || q.options.length !== 4) {
            errors.push(`Question ${q.id}: must have exactly 4 options`);
        }
        // 3d. Option IDs must be unique within a question
        const optionIds = q.options.map(o => o.id);
        if (new Set(optionIds).size !== optionIds.length) {
            errors.push(`Question ${q.id}: duplicate option IDs`);
        }
        // 3e. correctOptionId must reference an existing option
        if (!optionIds.includes(q.correctOptionId)) {
            errors.push(`Question ${q.id}: correctOptionId '${q.correctOptionId}' not in options`);
        }
        // 3f. explanation fields must be strings
        if (typeof q.explanation !== 'string') {
            errors.push(`Question ${q.id}: explanation must be string`);
        }
        // 3g. reviewStatus must be a valid enum value
        if (q.reviewStatus !== 'verified' && q.reviewStatus !== 'needs_review') {
            errors.push(`Question ${q.id}: reviewStatus invalid`);
        }
        // 3h. reviewIssues must be an array of strings
        if (!Array.isArray(q.reviewIssues) || !q.reviewIssues.every(i => typeof i === 'string')) {
            errors.push(`Question ${q.id}: reviewIssues must be string array`);
        }
        // 3i. sourcePage must be a valid 1-based page number
        if (typeof q.sourcePage !== 'number' || q.sourcePage < 1) {
            errors.push(`Question ${q.id}: sourcePage must be >= 1`);
        }
    }
    return errors;
}
/**
 * Performs complete validation of ExamJson including schema and cross-field validation.
 * Returns a structured result with all error details.
 */
export function validateExamJsonComplete(data) {
    const schemaErrors = validateExamJson(data);
    let crossFieldErrors = [];
    // Only perform cross-field validation if schema validation passes
    if (schemaErrors.length === 0 && data && typeof data === 'object') {
        try {
            crossFieldErrors = validateExamJsonCrossFields(data);
        }
        catch (e) {
            crossFieldErrors = [`Cross-field validation error: ${e instanceof Error ? e.message : String(e)}`];
        }
    }
    const isValid = schemaErrors.length === 0 && crossFieldErrors.length === 0;
    return {
        isValid,
        schemaErrors,
        crossFieldErrors,
        get allErrors() {
            return [...this.schemaErrors, ...this.crossFieldErrors];
        }
    };
}
//# sourceMappingURL=validator.js.map