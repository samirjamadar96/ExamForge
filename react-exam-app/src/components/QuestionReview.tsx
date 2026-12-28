import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, XCircle, HelpCircle, Flag } from 'lucide-react';
import type { ExamJson, AttemptState, QuestionResult, ResultFilter, Question } from '../types.ts';

interface QuestionReviewProps {
  exam: ExamJson;
  attempt: AttemptState;
  results: QuestionResult[];
  initialFilter: ResultFilter;
  onBack: () => void;
}

const QuestionReview: React.FC<QuestionReviewProps> = ({
  exam,
  attempt,
  results,
  initialFilter,
  onBack
}) => {
  const [filter, setFilter] = useState<ResultFilter>(initialFilter);

  // Filter questions based on selected filter
  const filteredResults = results.filter(r => {
    const isFlagged = attempt.flaggedQuestionIds.includes(r.questionId);
    if (filter === 'all') return true;
    if (filter === 'correct') return r.answerStatus === 'correct';
    if (filter === 'incorrect') return r.answerStatus === 'incorrect';
    if (filter === 'unanswered') return r.answerStatus === 'unanswered';
    if (filter === 'flagged') return isFlagged;
    return true;
  });

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="p-6 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-600 hover:text-slate-900 font-semibold text-sm transition-colors"
        >
          <ArrowLeft size={16} />
          Back to Summary
        </button>

        {/* Filter Pills */}
        <div className="flex gap-2">
          {(['all', 'correct', 'incorrect', 'unanswered', 'flagged'] as ResultFilter[]).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-colors ${
                filter === f
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Review List */}
      <div className="p-8 space-y-8 divide-y divide-slate-100">
        {filteredResults.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            No questions match the selected filter ({filter}).
          </div>
        ) : (
          filteredResults.map((res, index) => {
            const question: Question = exam.questions.find(q => q.id === res.questionId)!;
            const isFlagged = attempt.flaggedQuestionIds.includes(question.id);

            return (
              <div key={question.id} className={index > 0 ? 'pt-8' : ''}>
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-400">#{index + 1}</span>
                    {res.answerStatus === 'correct' && (
                      <span className="flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                        <CheckCircle2 size={14} /> Correct
                      </span>
                    )}
                    {res.answerStatus === 'incorrect' && (
                      <span className="flex items-center gap-1 text-xs font-bold text-red-700 bg-red-50 px-2.5 py-1 rounded-full border border-red-200">
                        <XCircle size={14} /> Incorrect
                      </span>
                    )}
                    {res.answerStatus === 'unanswered' && (
                      <span className="flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                        <HelpCircle size={14} /> Unanswered
                      </span>
                    )}
                    {isFlagged && (
                      <span className="flex items-center gap-1 text-xs font-bold text-amber-800 bg-amber-100 px-2.5 py-1 rounded-full border border-amber-300">
                        <Flag size={14} className="fill-amber-600" /> Flagged
                      </span>
                    )}
                  </div>

                  {question.sourceQuestionNumber && (
                    <span className="text-xs text-slate-400">
                      Source Q#{question.sourceQuestionNumber}
                    </span>
                  )}
                </div>

                <h4 className="text-lg font-semibold text-slate-900 mb-4">
                  {question.questionText}
                </h4>

                {/* Options Review */}
                <div className="space-y-2 mb-6">
                  {question.options.map(option => {
                    const isSelected = res.selectedOptionId === option.id;
                    const isCorrect = question.correctOptionId === option.id;

                    let borderColor = 'border-slate-200 bg-white';
                    let badgeColor = 'border-slate-300 bg-white text-slate-500';

                    if (isCorrect) {
                      borderColor = 'border-emerald-500 bg-emerald-50/40';
                      badgeColor = 'border-emerald-500 bg-emerald-600 text-white';
                    } else if (isSelected && !isCorrect) {
                      borderColor = 'border-red-500 bg-red-50/40';
                      badgeColor = 'border-red-500 bg-red-600 text-white';
                    }

                    return (
                      <div
                        key={option.id}
                        className={`p-4 rounded-xl border ${borderColor} transition-all`}
                      >
                        <div className="flex items-start gap-4">
                          <div className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs ${badgeColor}`}>
                            {option.id}
                          </div>
                          <div className="flex-1">
                            <div className="text-slate-800 font-medium mb-1 flex items-center justify-between">
                              <span>{option.text}</span>
                              <div className="flex gap-2 text-xs font-bold">
                                {isCorrect && <span className="text-emerald-700">Correct Answer</span>}
                                {isSelected && !isCorrect && <span className="text-red-700">Your Selection</span>}
                                {isSelected && isCorrect && <span className="text-emerald-700">Your Selection</span>}
                              </div>
                            </div>
                            {option.explanation && (
                              <p className="text-xs text-slate-600 mt-2 bg-white/80 p-2.5 rounded-lg border border-slate-200/60">
                                <strong>Explanation:</strong> {option.explanation}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* General Explanation */}
                {question.explanation && (
                  <div className="bg-indigo-50/50 border border-indigo-100 p-4 rounded-xl text-sm text-indigo-900">
                    <strong className="block font-bold mb-1 text-indigo-950">General Explanation:</strong>
                    {question.explanation}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default QuestionReview;
