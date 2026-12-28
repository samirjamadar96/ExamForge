import * as pdfjsLib from 'pdfjs-dist';
import type { Question, ExamJson } from '../types.ts';

// Use the legacy worker loading method for better compatibility
// This avoids Vite's asset import URL issues
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.worker.min.js',
  import.meta.url,
).toString();

export interface PdfExtractionResult {
  exam: ExamJson;
  errors: string[];
  warnings: string[];
}

/**
 * Extracts text from a PDF file (browser-compatible)
 */
async function extractTextFromPdf(file: File): Promise<{ text: string; pageCount: number; errors: string[] }> {
  const errors: string[] = [];

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({
    data: arrayBuffer
  }).promise;

  const pageCount = pdf.numPages;
  let fullText = '';

  for (let i = 1; i <= pageCount; i++) {
    try {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();

      const pageText = textContent.items
        .map((item: any) => item.str || '')
        .join(' ');

      fullText += `[PAGE ${i}]\n${pageText}\n\n`;
    } catch (pageErr: any) {
      errors.push(`Error extracting page ${i}: ${pageErr.message}`);
    }
  }

  return { text: fullText, pageCount, errors };
}

/**
 * Parses MCQ questions from extracted PDF text
 * Returns structured exam data
 */
function parseQuestionsFromText(text: string): {
  questions: Question[];
  warnings: string[];
  omittedQuestions: { number: number; reason: string }[];
} {
  const questions: Question[] = [];
  const warnings: string[] = [];
  const omittedQuestions: { number: number; reason: string }[] = [];

  // Clean up text
  const cleanText = text
    .replace(/\[PAGE \d+\]/g, '\n')
    .replace(/\s+/g, ' ')
    .trim();

  // Regex to find question number patterns: "1.", "2.", "Q1", "Question 1", etc.
  const questionRegex = /(?:^|\n)\s*(?:Question\s*)?(\d+)[.)]\s+/gi;

  let match;
  const questionMatches: { num: number; index: number }[] = [];

  while ((match = questionRegex.exec(cleanText)) !== null) {
    questionMatches.push({
      num: parseInt(match[1], 10),
      index: match.index
    });
  }

  if (questionMatches.length === 0) {
    warnings.push('No standard question number markers (e.g., "1.", "Q1") detected in PDF text.');
    return { questions, warnings, omittedQuestions };
  }

  // Process each question segment
  for (let i = 0; i < questionMatches.length; i++) {
    const current = questionMatches[i];
    const next = questionMatches[i + 1];
    const segmentEnd = next ? next.index : cleanText.length;
    const segmentText = cleanText.substring(current.index, segmentEnd);

    const parsed = parseSingleQuestionSegment(segmentText, current.num, i + 1);
    if (parsed) {
      questions.push(parsed);
      if (parsed.reviewIssues.length > 0) {
        warnings.push(`Question ${current.num}: ${parsed.reviewIssues.join(', ')}`);
      }
    } else {
      omittedQuestions.push({
        number: current.num,
        reason: 'Could not parse question text and options reliably'
      });
    }
  }

  return { questions, warnings, omittedQuestions };
}

/**
 * Parse a single question segment
 */
function parseSingleQuestionSegment(
  segment: string,
  questionNum: number,
  index: number
): Question | null {
  // Extract options A, B, C, D
  const optionRegex = /(?:\n|^)\s*([A-Da-d])[.)]\s+([^\n]+(?:\n(?!\s*[A-Da-d][.)]\s+)[^\n]+)*)/g;

  const optionsMap: Record<string, string> = {};
  let firstOptIndex = segment.length;
  let optMatch;

  while ((optMatch = optionRegex.exec(segment)) !== null) {
    const optId = optMatch[1].toUpperCase();
    optionsMap[optId] = optMatch[2].trim().replace(/\s+/g, ' ');
    if (optMatch.index < firstOptIndex) {
      firstOptIndex = optMatch.index;
    }
  }

  // Extract question text (before first option)
  let questionText = segment.substring(0, firstOptIndex)
    .replace(/^(?:Question\s*)?\d+[.)]\s*/i, '')
    .trim()
    .replace(/\s+/g, ' ');

  if (!questionText || Object.keys(optionsMap).length < 4) {
    // Mark as needs_review if partial
    const options = ['A', 'B', 'C', 'D'].map(id => ({
      id: id as 'A' | 'B' | 'C' | 'D',
      text: optionsMap[id] || `[Missing option ${id}]`,
      explanation: null as string | null
    }));

    return {
      id: `Q${String(index).padStart(3, '0')}`,
      sourceQuestionNumber: questionNum,
      questionText: questionText || 'Incomplete question text',
      questionType: 'single_choice' as const,
      options,
      correctOptionId: 'A' as 'A' | 'B' | 'C' | 'D',
      explanation: null,
      reviewStatus: 'needs_review' as const,
      sourcePage: null,
      reviewIssues: ['Incomplete question text or missing options']
    };
  }

  // Extract correct answer
  const answerRegex = /(?:correct\s*answer|answer)\s*[:-]?\s*([A-Da-d])/i;
  const answerMatch = segment.match(answerRegex);
  let correctOptionId: 'A' | 'B' | 'C' | 'D' = 'A';
  let reviewIssues: string[] = [];
  let needsReview = false;

  if (answerMatch) {
    correctOptionId = answerMatch[1].toUpperCase() as 'A' | 'B' | 'C' | 'D';
  } else {
    needsReview = true;
    reviewIssues.push('Correct answer not explicitly identified; defaulted to A');
  }

  // Extract explanation
  const explanationRegex = /(?:explanation|rationale)\s*[:-]?\s*([^\n]+)/i;
  const expMatch = segment.match(explanationRegex);
  const explanation = expMatch ? expMatch[1].trim() : null;

  const options = ['A', 'B', 'C', 'D'].map(id => ({
    id: id as 'A' | 'B' | 'C' | 'D',
    text: optionsMap[id] || '',
    explanation: null as string | null
  }));

  return {
    id: `Q${String(index).padStart(3, '0')}`,
    sourceQuestionNumber: questionNum,
    questionText,
    questionType: 'single_choice' as const,
    options,
    correctOptionId,
    explanation,
    reviewStatus: needsReview ? 'needs_review' as const : 'verified' as const,
    sourcePage: null,
    reviewIssues
  };
}

/**
 * Main conversion function: PDF file -> ExamJson
 */
export async function convertPdfToExamJson(file: File): Promise<PdfExtractionResult> {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Extract text from PDF
  const extraction = await extractTextFromPdf(file);
  errors.push(...extraction.errors);

  // Parse questions
  const parsed = parseQuestionsFromText(extraction.text);
  warnings.push(...parsed.warnings);

  const now = new Date().toISOString();
  const baseName = file.name.replace(/\.pdf$/i, '');
  const title = baseName
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());

  const exam: ExamJson = {
    schemaVersion: '1.0.0',
    exam: {
      id: `exam-${Date.now()}`,
      title,
      description: `Practice examination extracted from ${file.name}.`,
      totalQuestions: parsed.questions.length
    },
    questions: parsed.questions,
    extraction: {
      sourceFileName: file.name,
      status: parsed.warnings.length > 0 || parsed.omittedQuestions.length > 0 ? 'completed_with_warnings' : 'completed',
      processedAt: now,
      warnings: [...parsed.warnings, ...(errors.length > 0 ? errors : [])]
    }
  };

  return { exam, errors, warnings };
}