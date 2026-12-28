import React from 'react';
import { Award, RotateCcw, FileText } from 'lucide-react';
import type { ExamJson, AttemptState, QuestionResult, ResultsSummary, ResultFilter } from '../types.ts';
import { generatePerformancePdf } from '../utils/pdf-generator.ts';

interface ResultsSummaryProps {
  exam: ExamJson;
  summary: ResultsSummary;
  results: QuestionResult[];
  attempt: AttemptState;
  onReview: (filter: ResultFilter) => void;
  onRestart: () => void;
}

const ResultsSummaryView: React.FC<ResultsSummaryProps> = ({
  exam,
  summary,
  results,
  attempt,
  onReview,
  onRestart
}) => {
  const handleDownloadPdf = () => {
    generatePerformancePdf({ exam, summary, results });
  };

  const isPassing = summary.percentage >= 70;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Header Banner */}
      <div className={`p-8 text-white ${isPassing ? 'bg-emerald-600' : 'bg-indigo-600'}`}>
        <div className="flex items-center gap-3 mb-2">
          <Award size={32} />
          <h2 className="text-3xl font-bold">Exam Submitted Successfully</h2>
        </div>
        <p className="text-white/80 text-lg">
          {exam.exam.title} — Attempt Completed
        </p>
      </div>

      {/* Score Grid */}
      <div className="p-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 text-center">
            <div className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">Final Score</div>
            <div className="text-4xl font-extrabold text-indigo-600">{summary.percentage.toFixed(1)}%</div>
          </div>

          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 text-center">
            <div className="text-sm font-semibold text-emerald-700 uppercase tracking-wider mb-1">Correct</div>
            <div className="text-4xl font-extrabold text-emerald-600">{summary.correctCount}</div>
          </div>

          <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
            <div className="text-sm font-semibold text-red-700 uppercase tracking-wider mb-1">Incorrect</div>
            <div className="text-4xl font-extrabold text-red-600">{summary.incorrectCount}</div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 text-center">
            <div className="text-sm font-semibold text-amber-700 uppercase tracking-wider mb-1">Unanswered</div>
            <div className="text-4xl font-extrabold text-amber-600">{summary.unansweredCount}</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-4 justify-between items-center bg-slate-50 p-6 rounded-xl border border-slate-200 mb-8">
          <div>
            <h4 className="font-bold text-lg text-slate-800 mb-1">Review Performance & Explanations</h4>
            <p className="text-sm text-slate-500">Filter through questions to inspect correct answers and per-option explanations.</p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleDownloadPdf}
              className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-sm transition-colors"
            >
              <FileText size={18} />
              Export Assessment Report PDF
            </button>

            <button
              onClick={onRestart}
              className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold rounded-lg transition-colors"
            >
              <RotateCcw size={18} />
              New Attempt
            </button>
          </div>
        </div>

        {/* Filter Cards */}
        <h4 className="font-bold text-lg mb-4">Detailed Question Filters</h4>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <button
            onClick={() => onReview('all')}
            className="p-4 rounded-xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/50 text-left transition-all"
          >
            <div className="font-bold text-slate-800 text-lg">All</div>
            <div className="text-sm text-slate-500">{summary.totalQuestions} questions</div>
          </button>

          <button
            onClick={() => onReview('correct')}
            className="p-4 rounded-xl border border-emerald-200 hover:border-emerald-500 hover:bg-emerald-50/50 text-left transition-all"
          >
            <div className="font-bold text-emerald-800 text-lg">Correct</div>
            <div className="text-sm text-emerald-600">{summary.correctCount} questions</div>
          </button>

          <button
            onClick={() => onReview('incorrect')}
            className="p-4 rounded-xl border border-red-200 hover:border-red-500 hover:bg-red-50/50 text-left transition-all"
          >
            <div className="font-bold text-red-800 text-lg">Incorrect</div>
            <div className="text-sm text-red-600">{summary.incorrectCount} questions</div>
          </button>

          <button
            onClick={() => onReview('unanswered')}
            className="p-4 rounded-xl border border-amber-200 hover:border-amber-500 hover:bg-amber-50/50 text-left transition-all"
          >
            <div className="font-bold text-amber-800 text-lg">Unanswered</div>
            <div className="text-sm text-amber-600">{summary.unansweredCount} questions</div>
          </button>

          <button
            onClick={() => onReview('flagged')}
            className="p-4 rounded-xl border border-indigo-200 hover:border-indigo-500 hover:bg-indigo-50/50 text-left transition-all"
          >
            <div className="font-bold text-indigo-800 text-lg">Flagged</div>
            <div className="text-sm text-indigo-600">{attempt.flaggedQuestionIds.length} questions</div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResultsSummaryView;
