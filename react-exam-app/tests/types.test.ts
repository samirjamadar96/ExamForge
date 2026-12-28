/**
 * Unit tests for TypeScript type definitions and type guards.
 */

import type {
  Question,
  Option,
  ReviewStatus,
  SchemaVersion,
  ResultsSummary,
  QuestionResult,
  AnswerStatus
} from '../src/types.js';

describe('Type definitions', () => {
  describe('Schema types', () => {
    it('should accept valid SchemaVersion', () => {
      const valid: SchemaVersion = '1.0.0';
      expect(valid).toBe('1.0.0');
    });

    it('should accept ReviewStatus verified', () => {
      const status: ReviewStatus = 'verified';
      expect(status).toBe('verified');
    });

    it('should accept ReviewStatus needs_review', () => {
      const status: ReviewStatus = 'needs_review';
      expect(status).toBe('needs_review');
    });
  });

  describe('Option type', () => {
    it('should create a valid Option with all fields', () => {
      const option: Option = {
        id: 'A',
        text: 'Correct answer option',
        explanation: 'This is why it is correct'
      };
      expect(option.id).toBe('A');
      expect(option.text).toBe('Correct answer option');
      expect(option.explanation).toBe('This is why it is correct');
    });

    it('should accept all valid option IDs', () => {
      const ids: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];
      ids.forEach(id => {
        const option: Option = { id, text: 'text', explanation: 'explanation' };
        expect(option.id).toBe(id);
      });
    });
  });

  describe('Question type', () => {
    const createValidQuestion = (): Question => ({
      id: 'Q001',
      sourceQuestionNumber: 1,
      questionText: 'Sample question?',
      questionType: 'single_choice',
      options: [
        { id: 'A', text: 'Option A', explanation: 'Explanation for A' },
        { id: 'B', text: 'Option B', explanation: 'Explanation for B' },
        { id: 'C', text: 'Option C', explanation: 'Explanation for C' },
        { id: 'D', text: 'Option D', explanation: 'Explanation for D' }
      ],
      correctOptionId: 'B',
      explanation: 'The correct answer is B because...',
      reviewStatus: 'verified',
      sourcePage: 1,
      reviewIssues: []
    });

    it('should create a valid Question', () => {
      const q = createValidQuestion();
      expect(q.id).toBe('Q001');
      expect(q.questionType).toBe('single_choice');
      expect(q.options).toHaveLength(4);
    });

    it('should have correctOptionId match one of the options', () => {
      const q = createValidQuestion();
      const optionIds = q.options.map(o => o.id);
      expect(optionIds).toContain(q.correctOptionId);
    });
  });

  describe('ResultsSummary type', () => {
    it('should calculate correct percentage', () => {
      const summary: ResultsSummary = {
        totalQuestions: 10,
        correctCount: 8,
        incorrectCount: 1,
        unansweredCount: 1,
        percentage: 80
      };
      expect(summary.percentage).toBe(80);
      expect(summary.correctCount + summary.incorrectCount + summary.unansweredCount).toBe(summary.totalQuestions);
    });
  });

  describe('QuestionResult type', () => {
    it('should correctly classify answer status', () => {
      const q: QuestionResult = {
        questionId: 'Q001',
        selectedOptionId: 'A',
        correctOptionId: 'A',
        answerStatus: 'correct'
      };
      expect(q.answerStatus).toBe('correct');
    });
  });

  describe('AnswerStatus union type', () => {
    it('should accept all valid AnswerStatus values', () => {
      const statuses: AnswerStatus[] = ['correct', 'incorrect', 'unanswered'];
      statuses.forEach(status => {
        const result: QuestionResult = {
          questionId: 'Q001',
          selectedOptionId: null,
          correctOptionId: 'A',
          answerStatus: status
        };
        expect(result.answerStatus).toBe(status);
      });
    });
  });
});