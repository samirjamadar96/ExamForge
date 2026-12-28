import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Flag, AlertTriangle } from 'lucide-react';
import type { ExamJson, AttemptState, Question } from '../types.ts';

interface ExaminationProps {
  exam: ExamJson;
  initialAttempt: AttemptState;
  onSubmit: (finalAttempt: AttemptState) => void;
}

const Examination: React.FC<ExaminationProps> = ({ exam, initialAttempt, onSubmit }) => {
  const [attempt, setAttempt] = useState<AttemptState>(initialAttempt);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showFlaggedDrawer, setShowFlaggedDrawer] = useState(false);
  const [reviewingFlagged, setReviewingFlagged] = useState(false);
  const [flaggedQuestionIndex, setFlaggedQuestionIndex] = useState(0);

  const currentIndex = attempt.questionOrder.indexOf(attempt.currentQuestionId);
  const currentQuestionId = attempt.currentQuestionId;
  const currentQuestion: Question = exam.questions.find(q => q.id === currentQuestionId)!;

  const totalQuestions = attempt.questionOrder.length;

  // Track if user has ever reached the final question
  const hasReachedFinish = attempt.hasReachedFinish ?? false;

  // Get the ordered list of flagged question IDs
  const flaggedQuestionOrder = useMemo(() => {
    return attempt.flaggedQuestionIds
      .map(fId => ({
        id: fId,
        index: attempt.questionOrder.indexOf(fId)
      }))
      .sort((a, b) => a.index - b.index);
  }, [attempt.flaggedQuestionIds, attempt.questionOrder]);

  // Get the current flagged question being reviewed
  const currentFlaggedQuestionId = reviewingFlagged
    ? flaggedQuestionOrder.length > 0
      ? flaggedQuestionOrder[flaggedQuestionIndex].id
      : null
    : null;

  const currentFlaggedQuestion = currentFlaggedQuestionId
    ? exam.questions.find(q => q.id === currentFlaggedQuestionId)!
    : null;

  // Get current answer for the question being reviewed (preserves original answers)
  const currentReviewAnswer = currentFlaggedQuestionId
    ? attempt.answersByQuestionId[currentFlaggedQuestionId] || null
    : null;

  const handleSelectOption = (optionId: string) => {
    setAttempt(prev => ({
      ...prev,
      answersByQuestionId: {
        ...prev.answersByQuestionId,
        [currentQuestionId]: optionId
      }
    }));
  };

  const handleToggleFlag = () => {
    setAttempt(prev => {
      const isFlagged = prev.flaggedQuestionIds.includes(currentQuestionId);
      const newFlags = isFlagged
        ? prev.flaggedQuestionIds.filter(id => id !== currentQuestionId)
        : [...prev.flaggedQuestionIds, currentQuestionId];

      return {
        ...prev,
        flaggedQuestionIds: newFlags
      };
    });
  };

  const handleNext = () => {
    if (currentIndex < totalQuestions - 1) {
      const nextIndex = currentIndex + 1;
      setAttempt(prev => ({
        ...prev,
        currentQuestionId: prev.questionOrder[nextIndex],
        hasReachedFinish: nextIndex === totalQuestions - 1
      }));
    } else if (currentIndex === totalQuestions - 1) {
      // Already on last question, ensure flag is set
      setAttempt(prev => ({
        ...prev,
        hasReachedFinish: true
      }));
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setAttempt(prev => ({
        ...prev,
        currentQuestionId: prev.questionOrder[currentIndex - 1]
      }));
    }
  };

  const handleJumpToQuestion = (qId: string) => {
    const targetIndex = attempt.questionOrder.indexOf(qId);
    setAttempt(prev => ({
      ...prev,
      currentQuestionId: qId,
      hasReachedFinish: targetIndex === totalQuestions - 1 || prev.hasReachedFinish
    }));
    setShowFlaggedDrawer(false);
    setReviewingFlagged(false);
  };

  const handleFlaggedNext = () => {
    if (flaggedQuestionOrder.length > 0) {
      setFlaggedQuestionIndex(prev =>
        prev >= flaggedQuestionOrder.length - 1 ? 0 : prev + 1
      );
    }
  };

  const handleFlaggedPrev = () => {
    if (flaggedQuestionOrder.length > 0) {
      setFlaggedQuestionIndex(prev =>
        prev <= 0 ? flaggedQuestionOrder.length - 1 : prev - 1
      );
    }
  };

  const handleSelectReviewOption = (optionId: string) => {
    setAttempt(prev => ({
      ...prev,
      answersByQuestionId: {
        ...prev.answersByQuestionId,
        [currentFlaggedQuestionId!]: optionId
      }
    }));
  };

  const handleReturnToAllQuestions = () => {
    setReviewingFlagged(false);
    setShowFlaggedDrawer(false);
  };

  const handleToggleFlagInReview = () => {
    if (!currentFlaggedQuestionId) return;

    setAttempt(prev => {
      const isFlagged = prev.flaggedQuestionIds.includes(currentFlaggedQuestionId);
      const newFlags = isFlagged
        ? prev.flaggedQuestionIds.filter(id => id !== currentFlaggedQuestionId)
        : [...prev.flaggedQuestionIds, currentFlaggedQuestionId];

      return {
        ...prev,
        flaggedQuestionIds: newFlags
      };
    });
  };

  // Check if there are any flagged questions remaining
  const hasAnyFlaggedQuestions = flaggedQuestionOrder.length > 0;

  const answeredCount = Object.keys(attempt.answersByQuestionId).filter(
    k => attempt.answersByQuestionId[k] !== null && attempt.answersByQuestionId[k] !== undefined
  ).length;

  const flaggedCount = attempt.flaggedQuestionIds.length;
  const isCurrentFlagged = attempt.flaggedQuestionIds.includes(currentQuestionId);
  const selectedOption = attempt.answersByQuestionId[currentQuestionId] || null;

  // Calculate answered count - need separate for review mode
  const reviewAnsweredCount = Object.keys(attempt.answersByQuestionId).filter(
    k => attempt.answersByQuestionId[k] !== null && attempt.answersByQuestionId[k] !== undefined
  ).length;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Top Bar */}
      <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
        <div className="text-sm font-bold text-slate-700">
          {reviewingFlagged ? (
            <>
              <span className="text-amber-600">Flagged Review: {flaggedQuestionIndex + 1} of {flaggedQuestionOrder.length}</span>
              {currentFlaggedQuestion?.reviewStatus === 'needs_review' && (
                <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 bg-amber-100 text-amber-800 text-xs font-semibold rounded-full border border-amber-300">
                  <AlertTriangle size={11} />
                  Needs Review
                </span>
              )}
            </>
          ) : (
            <>
              Question {currentIndex + 1} of {totalQuestions}
              {currentQuestion.sourceQuestionNumber && (
                <span className="ml-2 font-normal text-slate-400">
                  (Source Q#{currentQuestion.sourceQuestionNumber})
                </span>
              )}
              {currentQuestion.reviewStatus === 'needs_review' && (
                <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 bg-amber-100 text-amber-800 text-xs font-semibold rounded-full border border-amber-300">
                  <AlertTriangle size={11} />
                  Needs Review
                </span>
              )}
            </>
          )}
        </div>

        <div className="flex items-center gap-4">
          <div className="text-xs font-semibold text-slate-500 bg-white px-3 py-1 rounded-full border border-slate-200">
            Answered: <strong className="text-indigo-600">
              {reviewingFlagged ? reviewAnsweredCount : answeredCount}
            </strong> / {reviewingFlagged ? flaggedQuestionOrder.length : totalQuestions}
          </div>

          {!reviewingFlagged && (
            <button
              onClick={handleToggleFlag}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                isCurrentFlagged
                  ? 'bg-amber-100 text-amber-800 border border-amber-300'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Flag size={14} className={isCurrentFlagged ? 'fill-amber-600' : ''} />
              {isCurrentFlagged ? 'Flagged' : 'Flag for Review'}
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-100 h-1.5">
        <div
          className="bg-indigo-600 h-1.5 transition-all duration-300"
          style={{
            width: reviewingFlagged
              ? `${((flaggedQuestionIndex + 1) / flaggedQuestionOrder.length) * 100}%`
              : `${((currentIndex + 1) / totalQuestions) * 100}%`
          }}
        />
      </div>

      {/* Flagged Review Mode - Full Page View */}
      {reviewingFlagged && hasAnyFlaggedQuestions ? (
        <>
          <div className="p-8">
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4 flex items-start gap-3">
              <Flag className="text-amber-600 flex-shrink-0 mt-0.5" size={18} />
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm text-amber-800 font-semibold">
                      Flagged Question {flaggedQuestionIndex + 1} of {flaggedQuestionOrder.length}
                    </p>
                    <p className="text-sm text-amber-700 mt-1">
                      You are reviewing only flagged questions. Use navigation buttons to move between them.
                    </p>
                  </div>
                  <button
                    onClick={handleToggleFlagInReview}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-100 text-amber-800 border border-amber-300 text-xs font-semibold rounded-lg hover:bg-amber-200 transition-colors"
                  >
                    <Flag size={12} className="fill-amber-600" />
                    Unflag Question
                  </button>
                </div>
              </div>
            </div>

            <h3 className="text-xl font-semibold mb-6 leading-relaxed">
              {currentFlaggedQuestion!.questionText}
            </h3>

            <div className="space-y-3 mb-8">
              {currentFlaggedQuestion!.options.map(option => {
                const isSelected = currentReviewAnswer === option.id;
                return (
                  <label
                    key={option.id}
                    onClick={() => handleSelectReviewOption(option.id)}
                    className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/50 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-slate-300 bg-white text-slate-500'
                    }`}>
                      {option.id}
                    </div>
                    <div className="text-slate-800 text-base leading-normal flex-1">
                      {option.text}
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Navigation Footer for Review Mode */}
          <div className="px-8 py-5 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
            <button
              onClick={handleReturnToAllQuestions}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 font-semibold text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <ChevronLeft size={18} />
              All Questions
            </button>

            <div className="flex items-center gap-3">
              {flaggedQuestionOrder.length > 1 && (
                <>
                  <button
                    onClick={handleFlaggedPrev}
                    className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 font-semibold text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
                  >
                    <ChevronLeft size={18} />
                    Prev Flagged
                  </button>
                  <button
                    onClick={handleFlaggedNext}
                    className="flex items-center gap-2 px-5 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                  >
                    Next Flagged
                    <ChevronRight size={18} />
                  </button>
                </>
              )}
            </div>
          </div>
        </>
      ) : reviewingFlagged ? (
        /* Empty State - no flagged questions in review mode */
        <>
          {/* Empty State - no flagged questions */}
          <div className="p-8 text-center">
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-6 mb-6">
              <h3 className="text-lg font-semibold text-amber-800 mb-2">
                No Flagged Questions
              </h3>
              <p className="text-sm text-amber-700">
                All flagged questions have been unmarked. Click a question in the exam to flag it again.
              </p>
            </div>
          </div>

          {/* Navigation Footer for Review Mode */}
          <div className="px-8 py-5 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
            <button
              onClick={handleReturnToAllQuestions}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 font-semibold text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <ChevronLeft size={18} />
              All Questions
            </button>
          </div>
        </>
      ) : (
        /* Normal Exam Mode */
        <>
          {/* Question Body */}
          <div className="p-8">
            <h3 className="text-xl font-semibold mb-6 leading-relaxed">
              {currentQuestion.questionText}
            </h3>

            <div className="space-y-3 mb-8">
              {currentQuestion.options.map(option => {
                const isSelected = selectedOption === option.id;
                return (
                  <label
                    key={option.id}
                    onClick={() => handleSelectOption(option.id)}
                    className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/50 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-slate-300 bg-white text-slate-500'
                    }`}>
                      {option.id}
                    </div>
                    <div className="text-slate-800 text-base leading-normal flex-1">
                      {option.text}
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Navigation Footer */}
          <div className="px-8 py-5 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 font-semibold text-slate-700 rounded-lg hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft size={18} />
              Previous
            </button>

            <div className="flex items-center gap-3">
              {flaggedCount > 0 && (
                <button
                  onClick={() => setShowFlaggedDrawer(true)}
                  className={`flex items-center gap-1.5 px-3 py-2 bg-amber-50 text-amber-800 border border-amber-200 text-sm font-semibold rounded-lg hover:bg-amber-100 transition-colors ${isCurrentFlagged ? 'bg-amber-100 text-amber-800 border border-amber-300' : ''}`}>
                  <Flag size={14} className={isCurrentFlagged ? 'fill-amber-600' : ''} />
                  Flagged ({flaggedCount})
                </button>
              )}
              {flaggedCount > 0 && flaggedCount > 1 && (
                <button
                  onClick={() => {
                    setFlaggedQuestionIndex(0);
                    setReviewingFlagged(true);
                  }}
                  className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                >
                  <Flag size={14} className="fill-white" />
                  Review Flagged ({flaggedCount})
                </button>
              )}

              {hasReachedFinish ? (
                <button
                  onClick={() => setShowConfirmModal(true)}
                  className="flex items-center gap-2 px-6 py-2 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-700 transition-colors shadow-sm"
                >
                  Finish Exam
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                >
                  Next
                  <ChevronRight size={18} />
                </button>
              )}
            </div>
          </div>
        </>
      )}

      {/* Flagged Questions List Modal */}
      {showFlaggedDrawer && !reviewingFlagged && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-screen p-6 shadow-xl border border-slate-200 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-bold flex items-center gap-2">
                <Flag className="text-amber-500 fill-amber-500" size={18} />
                Flagged Questions
              </h4>
              <button
                onClick={() => setShowFlaggedDrawer(false)}
                className="text-sm text-slate-500 hover:text-slate-700 transition-colors"
                aria-label="Close drawer"
              >
                ×
              </button>
            </div>

            {flaggedCount === 0 ? (
              <p className="text-slate-500 text-center py-8">No flagged questions yet.</p>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {attempt.flaggedQuestionIds.map((fId) => {
                  const qIndex = attempt.questionOrder.indexOf(fId);
                  const qObj = exam.questions.find(q => q.id === fId);

                  return (
                    <div
                      key={fId}
                      onClick={() => {
                        handleJumpToQuestion(fId);
                        setShowFlaggedDrawer(false);
                      }}
                      className="p-4 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-slate-50 cursor-pointer transition-all"
                    >
                      <div className="flex items-start gap-3">
                        <span className="text-xs font-bold text-slate-500 bg-slate-100 w-7 h-7 rounded-full flex items-center justify-center">
                          {qIndex !== -1 ? qIndex + 1 : '—'}
                        </span>
                        <div className="flex-1">
                          <p className="text-sm text-slate-700 line-clamp-2">
                            {qObj?.questionText || 'Question text not available'}
                          </p>
                          {qObj && qObj.options.slice(0, 2).map(opt => (
                            <div key={opt.id} className="flex items-center gap-2 mt-1">
                              <span className="text-xs font-bold text-slate-400">{opt.id})</span>
                              <span className="text-xs text-slate-500 line-clamp-1">
                                {opt.text}
                              </span>
                            </div>
                          ))}
                          {qObj && qObj.options.length > 2 && (
                            <p className="text-xs text-slate-400 mt-1">
                              +{qObj.options.length - 2} more options
                            </p>
                          )}
                        </div>
                        <Flag className="text-amber-500 flex-shrink-0 mt-1" size={14} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <button
              onClick={() => setShowFlaggedDrawer(false)}
              className="w-full py-2 bg-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-300 transition-colors mt-4"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Submission Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <h4 className="text-xl font-bold mb-2">Ready to Submit Exam?</h4>
            <p className="text-slate-600 text-sm mb-6">
              Once submitted, your answers will be locked and scored. Please review your attempt summary below:
            </p>

            <div className="bg-slate-50 rounded-lg p-4 mb-6 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Total Questions:</span>
                <span className="font-bold">{totalQuestions}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Answered:</span>
                <span className="font-bold text-emerald-600">{answeredCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Unanswered:</span>
                <span className="font-bold text-amber-600">{totalQuestions - answeredCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Flagged:</span>
                <span className="font-bold text-indigo-600">{flaggedCount}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-lg transition-colors"
              >
                Continue Exam
              </button>
              <button
                onClick={() => onSubmit(attempt)}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg transition-colors shadow-sm"
              >
                Confirm Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Examination;