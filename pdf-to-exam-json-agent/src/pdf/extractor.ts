/**
 * Extractor for PDF documents.
 *
 * This module handles reading raw PDF content, splitting pages, and
 * basic quality assessment for OCR-based text.
 */

import fs from 'fs';
import PDFParser from 'pdf-parse';

export interface PageData {
  pageNumber: number;
  text: string;
}

export interface ExtractionResult {
  pages: PageData[];
  totalPages: number;
  errors: string[];
}

/**
 * Reads a PDF file from the disk and parses it into structured page data.
 *
 * Logic:
 * 1. Validates file existence.
 * 2. Reads file into buffer.
 * 3. Uses 'pdf-parse' to extract raw text content.
 * 4. Splits raw text using form feed (\f) which denotes PDF page boundaries.
 */
export async function extractPdfText(pdfPath: string): Promise<ExtractionResult> {
  const errors: string[] = [];

  if (!fs.existsSync(pdfPath)) {
    throw new Error(`PDF file not found: ${pdfPath}`);
  }

  const pdfBuffer = fs.readFileSync(pdfPath);
  const pdfData = await PDFParser(pdfBuffer);

  const pages: PageData[] = [];

  // pdf-parse library uses \f to separate text content between pages.
  const pageTexts = pdfData.text.split('\f');

  for (let i = 0; i < pageTexts.length; i++) {
    pages.push({
      pageNumber: i + 1,
      text: pageTexts[i].trim()
    });
  }

  return {
    pages,
    totalPages: pageTexts.length,
    errors
  };
}

/**
 * Extracts the base filename (e.g., 'exam.pdf') from a full file system path.
 */
export function getSourceFileName(path: string): string {
  return path.split(/[/\\]/).pop() || 'unknown.pdf';
}

/**
 * Heuristic to detect if text has low quality typical of poor OCR scans.
 */
export function isOcrQuality(text: string): boolean {
  // Threshold: Very short text usually implies incomplete extraction or empty pages.
  if (text.length < 100) return true;

  // Regex to catch common artifacts of bad PDF scan conversion.
  const ocrPatterns = [
    /~~+/g,           // Excessive tildes used as separators
    //g,             // Unicode replacement characters
    /([a-zA-Z])\1{10,}/g,  // Repeated characters (e.g., "aaaaaaaaaaa")
  ];

  return ocrPatterns.some(pattern => pattern.test(text));
}