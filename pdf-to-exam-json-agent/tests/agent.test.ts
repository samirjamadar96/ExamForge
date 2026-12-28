import { describe, it, expect } from 'vitest';
import { validateExamJsonComplete } from './shared-contract/validator.js';

describe('Schema Validator', () => {
  it('should validate a correct minimal exam JSON', () => {
    const validJson = {
      schemaVersion: '1.0.0',
      exam: {
        id: 'exam-001',
        title: 'Sample Exam',
        description: 'Test',
        totalQuestions: 1
      },
      questions: [
        {
          id: 'Q001',
          sourceQuestionNumber: 1,
          questionText: 'Test Question',
          questionType: 'single_choice',
          options: [
            { id: 'A', text: 'Option A', explanation: 'A' },
            { id: 'B', text: 'Option B', explanation: 'B' },
            { id: 'C', text: 'Option C', explanation: 'C' },
            { id: 'D', text: 'Option D', explanation: 'D' }
          ],
          correctOptionId: 'A',
          explanation: 'Correct',
          reviewStatus: 'verified',
          sourcePage: 1,
          reviewIssues: []
        }
      ],
      extraction: {
        sourceFileName: 'test.pdf',
        status: 'completed',
        processedAt: '2026-12-27T12:00:00Z',
        warnings: []
      }
    };

    const result = validateExamJsonComplete(validJson);
    expect(result.isValid).toBe(true);
  });

  it('should invalidate an exam JSON with incorrect schemaVersion', () => {
    const invalidJson = {
      schemaVersion: '2.0.0', // Wrong
      exam: { id: 'e1', title: 'T', description: 'D', totalQuestions: 0 },
      questions: [],
      extraction: { sourceFileName: 'f', status: 'completed', processedAt: '2026-12-27T12:00:00Z', warnings: [] }
    };
    const result = validateExamJsonComplete(invalidJson);
    expect(result.isValid).toBe(false);
  });
});