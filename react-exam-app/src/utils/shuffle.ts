/**
 * Fisher-Yates shuffle implementation.
 *
 * Shuffles an array in place using the modern Fisher-Yates algorithm
 * for uniform distribution of all possible permutations.
 *
 * @template T - The type of elements in the array
 * @param array - The array to shuffle (will not be mutated)
 * @returns A new array with elements shuffled in random order
 */
export function shuffle<T>(array: T[]): T[] {
  const result = [...array];

  // Fisher-Yates shuffle: iterate from last element to first
  // At each step, swap current element with a random element at or before it
  for (let i = result.length - 1; i > 0; i--) {
    // Generate random index from 0 to i (inclusive)
    const j = Math.floor(Math.random() * (i + 1));

    // Swap elements at positions i and j
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}