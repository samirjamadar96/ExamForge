/**
 * Command-line interface for the PDF-to-Exam JSON agent.
 *
 * Usage:
 *   npx ts-node src/cli.ts <input.pdf> [-o <output.json>]
 *
 * This orchestrates the extraction, parsing, assembly, and validation pipeline.
 */

import { Command } from 'commander';
import { extractPdfText, getSourceFileName } from './pdf/extractor.js';
import { parseQuestionsFromPages, assembleExamJson } from './parser.js';
import { validateExamJsonComplete } from '../shared-contract/validator.js';
import fs from 'fs';
import path from 'path';

const program = new Command();

program
  .name('pdf-to-exam-json')
  .description('Extracts exam questions from PDF to JSON')
  .version('1.0.0')
  .argument('<pdfFile>', 'path to the source PDF')
  .option('-o, --output <file>', 'output JSON file path')
  .action(async (pdfFile, options) => {
    try {
      console.log(`Processing: ${pdfFile}...`);

      // Step 1: Extract raw text from every PDF page
      const { pages } = await extractPdfText(pdfFile);

      // Step 2: Parse pages into raw question structures (TBD)
      const rawQuestions = parseQuestionsFromPages(pages);

      // Step 3: Assemble into schema-compliant ExamJson
      const examJson = assembleExamJson(rawQuestions, getSourceFileName(pdfFile));

      // Step 4: Validate output against hardcoded schema
      const validation = validateExamJsonComplete(examJson);

      if (!validation.isValid) {
        console.error('Validation failed:', validation.allErrors);
        process.exit(1);
      }

      // Step 5: Write valid JSON to output file
      const outputFile = options.output || `${path.basename(pdfFile, '.pdf')}.json`;
      fs.writeFileSync(outputFile, JSON.stringify(examJson, null, 2));

      console.log(`Successfully generated ${outputFile}`);
    } catch (error) {
      console.error('Error:', error);
      process.exit(1);
    }
  });

program.parse();