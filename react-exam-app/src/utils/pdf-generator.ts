import { jsPDF } from 'jspdf';
import { applyPlugin } from 'jspdf-autotable';
import type { ExamJson, QuestionResult, ResultsSummary } from '../types.ts';

// Apply the jspdf-autotable plugin to jsPDF prototype
// This adds autoTable method to all jsPDF instances
const jsPdfProto = (jsPDF as any).prototype;
if (typeof jsPdfProto !== 'undefined' && !jsPdfProto.autoTable) {
  applyPlugin(jsPDF);
}

interface GeneratePdfParams {
  exam: ExamJson;
  summary: ResultsSummary;
  results: QuestionResult[];
}

/**
 * Generates a performance and revision PDF from the browser.
 * Includes score summary and detailed review for incorrect/unanswered questions.
 */
export const generatePerformancePdf = ({
  exam,
  summary,
  results
}: GeneratePdfParams) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 15;

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(30, 41, 59); // slate-800
  doc.text('Examination Performance Report', margin, 25);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139); // slate-500
  doc.text(`Generated: ${new Date().toLocaleString()}`, margin, 32);

  // Exam Info Box
  doc.setDrawColor(203, 213, 225); // slate-300
  doc.setFillColor(248, 250, 252); // slate-50
  doc.rect(margin, 40, pageWidth - (margin * 2), 35, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42); // slate-900
  doc.text(exam.exam.title, margin + 5, 50);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105); // slate-600
  doc.text(`Total Questions: ${summary.totalQuestions}`, margin + 5, 58);
  doc.text(`Source: ${exam.extraction.sourceFileName}`, margin + 5, 64);
  doc.text(`Date Processed: ${new Date(exam.extraction.processedAt).toLocaleDateString()}`, margin + 5, 70);

  // Score Summary
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  doc.text('Score Summary', margin, 90);

  const statsData = [
    ['Final Percentage', `${summary.percentage.toFixed(1)}%`],
    ['Correct Answers', summary.correctCount.toString()],
    ['Incorrect Answers', summary.incorrectCount.toString()],
    ['Unanswered', summary.unansweredCount.toString()],
  ];

  (doc as any).autoTable({
    startY: 95,
    margin: { left: margin },
    tableWidth: 80,
    body: statsData,
    theme: 'grid',
    styles: { fontSize: 10 },
    headStyles: { fillColor: [79, 70, 229] }, // indigo-600
  });

  // Revision Section
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('Revision Guide (Incorrect & Unanswered)', margin, (doc as any).lastAutoTable.finalY + 20);

  const revisionQuestions = results.filter(r => r.answerStatus !== 'correct');

  if (revisionQuestions.length === 0) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(11);
    doc.setTextColor(22, 163, 74); // emerald-600
    doc.text('Perfect score! No revision questions to display.', margin, (doc as any).lastAutoTable.finalY + 30);
  } else {
    let y = (doc as any).lastAutoTable.finalY + 30;

    revisionQuestions.forEach((res, index) => {
      const q = exam.questions.find(qObj => qObj.id === res.questionId)!;

      // Check for page break
      if (y > 250) {
        doc.addPage();
        y = 20;
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);

      const qNumText = `Question #${index + 1} (${res.answerStatus.toUpperCase()})`;
      doc.text(qNumText, margin, y);
      y += 6;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      const qTextLines = doc.splitTextToSize(q.questionText, pageWidth - (margin * 2));
      doc.text(qTextLines, margin, y);
      y += (qTextLines.length * 5) + 5;

      // Answers
      doc.setFont('helvetica', 'bold');
      doc.text(`Correct Answer: ${q.correctOptionId} - ${q.options.find(o => o.id === q.correctOptionId)?.text}`, margin, y);
      y += 6;

      doc.setFont('helvetica', 'italic');
      doc.setTextColor(100, 116, 139);
      const userText = res.selectedOptionId
        ? `${res.selectedOptionId} - ${q.options.find(o => o.id === res.selectedOptionId)?.text}`
        : 'Not answered';
      doc.text(`Your Answer: ${userText}`, margin, y);
      y += 10;

      // Explanation
      if (q.explanation) {
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(79, 70, 229);
        doc.text('Explanation:', margin, y);
        y += 5;
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(71, 85, 105);
        const expLines = doc.splitTextToSize(q.explanation, pageWidth - (margin * 2));
        doc.text(expLines, margin, y);
        y += (expLines.length * 5) + 10;
      } else {
        y += 5;
      }

      doc.setDrawColor(226, 232, 240); // slate-200
      doc.line(margin, y - 5, pageWidth - margin, y - 5);
      y += 5;
    });
  }

  // Save PDF
  doc.save(`exam-performance-${exam.exam.id}.pdf`);
};
