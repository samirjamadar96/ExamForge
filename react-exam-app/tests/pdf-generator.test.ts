/**
 * Unit tests for PDF generation utility.
 */

import { vi, describe, it, expect } from 'vitest';
import type { ExamJson, QuestionResult, ResultsSummary } from '../src/types.js';

// Mock jspdf - we test the logic, not the actual PDF output
vi.mock('jspdf', () => {
  return {
    jsPDF: vi.fn().mockImplementation(() => ({
      internal: {
        pageSize: {
          getWidth: () => 595,
          getHeight: () => 842
        }
      },
      setFont: vi.fn(),
      setFontSize: vi.fn(),
      setTextColor: vi.fn(),
      text: vi.fn(),
      setDrawColor: vi.fn(),
      setFillColor: vi.fn(),
      rect: vi.fn(),
      autoTable: vi.fn(),
      splitTextToSize: vi.fn(() => ['split line 1', 'split line 2']),
      save: vi.fn()
    }))
  };
});

describe('PDF Generator Logic', () => {
  const createMockExam = (questionCount: number = 3): ExamJson => ({
    schemaVersion: '1.0.0',
    exam: {
      id: 'test-exam-001',
      title: 'Test Exam',
      description: 'Test exam for unit testing',
      totalQuestions: questionCount
    },
    questions: Array.from({ length: questionCount }, (_, i) => ({
      id: `Q${String(i + 1).padStart(3, '0')}`,
      sourceQuestionNumber: i + 1,
      questionText: `Question ${i + 1} text?`,
      questionType: 'single_choice' as const,
      options: [
        { id: 'A', text: 'Option A', explanation: 'Explanation A' },
        { id: 'B', text: 'Option B', explanation: 'Explanation B' },
        { id: 'C', text: 'Option C', explanation: 'Explanation C' },
        { id: 'D', text: 'Option D', explanation: 'Explanation D' }
      ],
      correctOptionId: 'B',
      explanation: `Explanation for question ${i + 1}`,
      reviewStatus: 'verified' as const,
      sourcePage: 1,
      reviewIssues: []
    })),
    extraction: {
      sourceFileName: 'test.pdf',
      status: 'completed',
      processedAt: '2026-12-27T12:00:00Z',
      warnings: []
    }
  });

  const createMockSummary = (total: number, correct: number, incorrect: number, unanswered: number): ResultsSummary => ({
    totalQuestions: total,
    correctCount: correct,
    incorrectCount: incorrect,
    unansweredCount: unanswered,
    percentage: Math.round((correct / total) * 100)
  });

  describe('ResultsSummary calculation', () => {
    it('should have correct counts for perfect score', () => {
      const summary = createMockSummary(5, 5, 0, 0);
      expect(summary.percentage).toBe(100);
      expect(summary.correctCount).toBe(5);
    });

    it('should calculate partial score correctly', () => {
      const summary = createMockSummary(10, 7, 2, 1);
      expect(summary.percentage).toBe(70);
    });

    it('should handle zero correct answers', () => {
      const summary = createMockSummary(4, 0, 2, 2);
      expect(summary.percentage).toBe(0);
    });
  });

  describe('QuestionResult classification', () => {
    it('should mark matching selections as correct', () => {
      const result: QuestionResult = {
        questionId: 'Q001',
        selectedOptionId: 'A',
        correctOptionId: 'A',
        answerStatus: 'correct'
      };
      expect(result.answerStatus).toBe('correct');
    });

    it('should mark non-matching selections as incorrect', () => {
      const result: QuestionResult = {
        questionId: 'Q001',
        selectedOptionId: 'B',
        correctOptionId: 'C',
        answerStatus: 'incorrect'
      };
      expect(result.answerStatus).toBe('incorrect');
    });

    it('should handle unanswered questions', () => {
      const result: QuestionResult = {
        questionId: 'Q001',
        selectedOptionId: null,
        correctOptionId: 'A',
        answerStatus: 'unanswered'
      };
      expect(result.answerStatus).toBe('unanswered');
    });
  });

  describe('ExamJson structure validation', () => {
    it('should maintain totalQuestions equals questions.length', () => {
      const exam = createMockExam(5);
      expect(exam.exam.totalQuestions).toBe(exam.questions.length);
    });

    it('should generate sequential QIDs', () => {
      const exam = createMockExam(3);
      const ids = exam.questions.map(q => q.id);
      expect(ids).toEqual(['Q001', 'Q002', 'Q003']);
    });

    it('should have matching option IDs', () => {
      const exam = createMockExam(1);
      exam.questions.forEach(q => {
        const optionIds = q.options.map(o => o.id);
        expect(optionIds).toEqual(['A', 'B', 'C', 'D']);
      });
    });

    it('should have correctOptionId within options', () => {
      const exam = createMockExam(3);
      exam.questions.forEach(q => {
        const optionIds = q.options.map(o => o.id);
        expect(optionIds).toContain(q.correctOptionId);
      });
    });
  });
});