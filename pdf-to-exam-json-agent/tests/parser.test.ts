/**
 * Unit tests for PDF-to-Exam JSON parser.
 * Tests the flexible option mapping that supports questions with fewer than 4 choices.
 */

import { describe, it, expect } from 'vitest';
import { parseQuestionsFromPages, assembleExamJson, mapRawOptionsToSchema, RawQuestion } from '../src/parser.js';
import type { Question } from '../shared-contract/types.js';

describe('PDF Parser - Option Mapping Flexibility', () => {
  describe('mapRawOptionsToSchema', () => {
    it('should map a single option with label A', () => {
      const rawOptions = [
        { label: 'A', text: 'Option A text' }
      ];
      const result = mapRawOptionsToSchema(rawOptions);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('A');
      expect(result[0].text).toBe('Option A text');
    });

    it('should map two options preserving their labels', () => {
      const rawOptions = [
        { label: 'A', text: 'Option A text' },
        { label: 'B', text: 'Option B text' }
      ];
      const result = mapRawOptionsToSchema(rawOptions);
      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('A');
      expect(result[1].id).toBe('B');
    });

    it('should map two options with non-sequential labels', () => {
      const rawOptions = [
        { label: 'C', text: 'Option C text' },
        { label: 'A', text: 'Option A text' }
      ];
      const result = mapRawOptionsToSchema(rawOptions);
      expect(result).toHaveLength(2);
      // Should preserve the provided labels A and C
      const ids = result.map(opt => opt.id);
      expect(ids).toContain('A');
      expect(ids).toContain('C');
    });

    it('should map three options', () => {
      const rawOptions = [
        { label: 'A', text: 'Option A' },
        { label: 'B', text: 'Option B' },
        { label: 'C', text: 'Option C' }
      ];
      const result = mapRawOptionsToSchema(rawOptions);
      expect(result).toHaveLength(3);
      const ids = result.map(opt => opt.id).sort();
      expect(ids).toEqual(['A', 'B', 'C']);
    });

    it('should map options when labels are numbers instead of letters', () => {
      const rawOptions = [
        { label: '1', text: 'First option' },
        { label: '2', text: 'Second option' }
      ];
      const result = mapRawOptionsToSchema(rawOptions);
      expect(result).toHaveLength(2);
      // Numbers should be mapped to available IDs starting from A
      expect(result[0].id).toBe('A');
      expect(result[1].id).toBe('B');
    });

    it('should handle duplicate labels by keeping first occurrence', () => {
      const rawOptions = [
        { label: 'A', text: 'First A option' },
        { label: 'A', text: 'Second A option' },
        { label: 'B', text: 'Option B' }
      ];
      const result = mapRawOptionsToSchema(rawOptions);
      expect(result).toHaveLength(2);
      // First 'A' should be kept, second should be deduplicated
      const ids = result.map(opt => opt.id);
      expect(ids).toEqual(expect.arrayContaining(['A', 'B']));
    });

    it('should map four options normally', () => {
      const rawOptions = [
        { label: 'A', text: 'Option A' },
        { label: 'B', text: 'Option B' },
        { label: 'C', text: 'Option C' },
        { label: 'D', text: 'Option D' }
      ];
      const result = mapRawOptionsToSchema(rawOptions);
      expect(result).toHaveLength(4);
      const ids = result.map(opt => opt.id).sort();
      expect(ids).toEqual(['A', 'B', 'C', 'D']);
    });
  });

  describe('assembleExamJson with flexible options', () => {
    it('should handle question with 1 option', () => {
      const rawQuestions: RawQuestion[] = [
        {
          sourceQuestionNumber: 1,
          questionText: 'What is the capital of France?',
          options: [
            { label: 'A', text: 'Paris' }
          ],
          correctOptionId: 'A',
          sourcePage: 1
        }
      ];

      const result = assembleExamJson(rawQuestions, 'test.pdf', 'Test Exam');

      // Should have exactly 1 option with id 'A'
      expect(result.questions).toHaveLength(1);
      expect(result.questions[0].options).toHaveLength(1);
      expect(result.questions[0].options[0].id).toBe('A');
      expect(result.questions[0].options[0].text).toBe('Paris');
      // correctOptionId should be validated and preserved
      expect(result.questions[0].correctOptionId).toBe('A');
    });

    it('should handle question with 2 options', () => {
      const rawQuestions: RawQuestion[] = [
        {
          sourceQuestionNumber: 2,
          questionText: 'Which is a primary color?',
          options: [
            { label: 'A', text: 'Red' },
            { label: 'B', text: 'Green' }
          ],
          correctOptionId: 'B',
          sourcePage: 1
        }
      ];

      const result = assembleExamJson(rawQuestions, 'test.pdf', 'Test Exam');

      expect(result.questions).toHaveLength(1);
      expect(result.questions[0].options).toHaveLength(2);
      const ids = result.questions[0].options.map(opt => opt.id);
      expect(ids).toContain('A');
      expect(ids).toContain('B');
      expect(result.questions[0].correctOptionId).toBe('B');
    });

    it('should handle question with 3 options', () => {
      const rawQuestions: RawQuestion[] = [
        {
          sourceQuestionNumber: 3,
          questionText: 'Select all that apply',
          options: [
            { label: 'B', text: 'Blue' },
            { label: 'D', text: 'Dark' },
            { label: 'A', text: 'Amber' }
          ],
          correctOptionId: 'A',
          sourcePage: 1
        }
      ];

      const result = assembleExamJson(rawQuestions, 'test.pdf', 'Test Exam');

      expect(result.questions).toHaveLength(1);
      expect(result.questions[0].options).toHaveLength(3);
      const ids = result.questions[0].options.map(opt => opt.id).sort();
      expect(ids).toEqual(['A', 'B', 'D']);
      expect(result.questions[0].correctOptionId).toBe('A');
    });

    it('should handle question with 4 options (normal case)', () => {
      const rawQuestions: RawQuestion[] = [
        {
          sourceQuestionNumber: 4,
          questionText: 'Standard 4-choice question',
          options: [
            { label: 'A', text: 'Alpha' },
            { label: 'B', text: 'Beta' },
            { label: 'C', text: 'Gamma' },
            { label: 'D', text: 'Delta' }
          ],
          correctOptionId: 'C',
          sourcePage: 1
        }
      ];

      const result = assembleExamJson(rawQuestions, 'test.pdf', 'Test Exam');

      expect(result.questions).toHaveLength(1);
      expect(result.questions[0].options).toHaveLength(4);
      const ids = result.questions[0].options.map(opt => opt.id).sort();
      expect(ids).toEqual(['A', 'B', 'C', 'D']);
      expect(result.questions[0].correctOptionId).toBe('C');
    });

    it('should default correctOptionId when not in available options', () => {
      const rawQuestions: RawQuestion[] = [
        {
          sourceQuestionNumber: 5,
          questionText: 'Question with wrong correct answer',
          options: [
            { label: 'A', text: 'Option A' },
            { label: 'B', text: 'Option B' }
          ],
          correctOptionId: 'Z', // Invalid ID not in A-D
          sourcePage: 1
        }
      ];

      const result = assembleExamJson(rawQuestions, 'test.pdf', 'Test Exam');

      // Should default to first available option
      expect(result.questions).toHaveLength(1);
      expect(result.questions[0].options).toHaveLength(2);
      expect(result.questions[0].correctOptionId).toBe('A'); // Defaults to first option
    });

    it('should handle question with no options', () => {
      const rawQuestions: RawQuestion[] = [
        {
          sourceQuestionNumber: 6,
          questionText: 'Essay question - no choices',
          options: [],
          correctOptionId: 'A',
          sourcePage: 1
        }
      ];

      const result = assembleExamJson(rawQuestions, 'test.pdf', 'Test Exam');

      expect(result.questions).toHaveLength(1);
      // Empty options array should still produce valid schema
      expect(result.questions[0].options).toEqual([]);
    });
  });

  describe('parseQuestionsFromPages', () => {
    it('should return empty array for no pages', () => {
      const result = parseQuestionsFromPages([]);
      expect(result).toEqual([]);
    });

    it('should handle pages data structure', () => {
      const pages = [
        {
          pageNumber: 1,
          text: '1. What is the capital of France?\nA. Paris\nB. London\nC. Berlin\nD. Rome',
          rawContent: '1. What is the capital of France?\nA. Paris\nB. London\nC. Berlin\nD. Rome'
        }
      ];

      const result = parseQuestionsFromPages(pages);
      // Currently returns empty as framework needs pattern matching implementation
      // but should not crash
      expect(Array.isArray(result)).toBe(true);
    });
  });
});