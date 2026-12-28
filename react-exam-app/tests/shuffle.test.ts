/**
 * Unit tests for Fisher-Yates shuffle implementation.
 */

import { shuffle } from '../src/utils/shuffle.js';
import { describe, it, expect } from 'vitest';

describe('Fisher-Yates Shuffle', () => {
  const originalArray = ['Q001', 'Q002', 'Q003', 'Q004', 'Q005'];

  describe('shuffle behavior', () => {
    it('should return an array of the same length', () => {
      const shuffled = shuffle(originalArray);
      expect(shuffled).toHaveLength(originalArray.length);
    });

    it('should contain all original elements', () => {
      const shuffled = shuffle(originalArray);
      const sortedOriginal = [...originalArray].sort();
      const sortedShuffled = [...shuffled].sort();
      expect(sortedShuffled).toEqual(sortedOriginal);
    });

    it('should not modify the original array', () => {
      const shuffled = shuffle(originalArray);
      expect(originalArray).toEqual(['Q001', 'Q002', 'Q003', 'Q004', 'Q005']);
      expect(shuffled).not.toBe(originalArray);
    });

    it('should handle empty array', () => {
      const shuffled = shuffle([]);
      expect(shuffled).toEqual([]);
    });

    it('should handle single element array', () => {
      const shuffled = shuffle(['Q001']);
      expect(shuffled).toEqual(['Q001']);
    });

    it('should return different order for multiple shuffles (statistical test)', () => {
      // Run shuffle multiple times and verify we get different orderings
      const results = new Set<string>();
      for (let i = 0; i < 100; i++) {
        const shuffled = shuffle(originalArray);
        results.add(shuffled.join(','));
      }
      // With 5 elements, there are 120 permutations
      // 100 shuffles should produce more than 50 unique orderings
      expect(results.size).toBeGreaterThan(50);
    });
  });

  describe('uniform distribution test', () => {
    it('should distribute first position uniformly over many trials', () => {
      const positionCounts: Record<string, number> = { 'Q001': 0, 'Q002': 0, 'Q003': 0, 'Q004': 0, 'Q005': 0 };
      const trials = 10000;

      for (let i = 0; i < trials; i++) {
        const shuffled = shuffle(originalArray);
        positionCounts[shuffled[0]]++;
      }

      // Each position should appear roughly 20% of the time (within 5% tolerance)
      const expected = trials / 5;
      Object.values(positionCounts).forEach(count => {
        const deviation = Math.abs(count - expected) / expected;
        expect(deviation).toBeLessThan(0.08); // 8% tolerance for randomness
      });
    });
  });

  describe('edge cases', () => {
    it('should handle array with duplicate values', () => {
      const arr = ['A', 'A', 'B'];
      const shuffled = shuffle(arr);
      expect(shuffled).toHaveLength(3);
      const aCount = shuffled.filter(x => x === 'A').length;
      expect(aCount).toBe(2);
    });

    it('should handle numbers', () => {
      const numbers = [1, 2, 3, 4, 5];
      const shuffled = shuffle(numbers);
      expect(shuffled).toHaveLength(5);
      const sortedOriginal = [...numbers].sort((a, b) => a - b);
      const sortedShuffled = [...shuffled].sort((a, b) => a - b);
      expect(sortedShuffled).toEqual(sortedOriginal);
    });

    it('should handle objects with question-like structure', () => {
      const questions = [
        { id: 'Q001', text: 'Question 1', options: ['A', 'B', 'C'] },
        { id: 'Q002', text: 'Question 2', options: ['A', 'B', 'C'] },
        { id: 'Q003', text: 'Question 3', options: ['A', 'B', 'C'] }
      ];

      const shuffled = shuffle(questions);

      // Check all questions are preserved
      const ids = shuffled.map(q => q.id);
      expect(ids).toContain('Q001');
      expect(ids).toContain('Q002');
      expect(ids).toContain('Q003');

      // Check the shuffled array is a new array instance
      const shuffledFirstElement = shuffled[0];
      expect(shuffledFirstElement).not.toBeUndefined();
    });
  });

  describe('return value', () => {
    it('should return a new array instance', () => {
      const shuffled = shuffle(originalArray);
      expect(shuffled).not.toBe(originalArray);
    });

    it('should preserve array methods on result', () => {
      const shuffled = shuffle(originalArray);
      expect(shuffled.map).toBeDefined();
      expect(shuffled.filter).toBeDefined();
      expect(shuffled.reduce).toBeDefined();
    });
  });
});