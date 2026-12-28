import { useState } from 'react';
import type { ExamJson, AttemptState, QuestionResult, ResultsSummary, ResultFilter } from './types.ts';
import ExamImport from './components/ExamImport';
import ExamOverview from './components/ExamOverview';
import Examination from './components/Examination';
import ResultsSummaryView from './components/ResultsSummary';
import QuestionReview from './components/QuestionReview';

type AppPhase = 'import' | 'overview' | 'exam' | 'results' | 'review';

function App() {
  const [phase, setPhase] = useState<AppPhase>('import');
  const [examData, setExamData] = useState<ExamJson | null>(null);
  const [attempt, setAttempt] = useState<AttemptState | null>(null);
  const [results, setResults] = useState<QuestionResult[] | null>(null);
  const [summary, setSummary] = useState<ResultsSummary | null>(null);
  const [filter, setFilter] = useState<ResultFilter>('all');

  const handleExamLoaded = (data: ExamJson) => {
    setExamData(data);
    setPhase('overview');
  };

  const handleStartExam = () => {
    if (!examData) return;

    // Fisher-Yates shuffle of question IDs
    const questionIds = examData.questions.map(q => q.id);
    const shuffledIds = [...questionIds];
    for (let i = shuffledIds.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledIds[i], shuffledIds[j]] = [shuffledIds[j], shuffledIds[i]];
    }

    const initialAttempt: AttemptState = {
      questionOrder: shuffledIds,
      answersByQuestionId: {},
      flaggedQuestionIds: [],
      currentQuestionId: shuffledIds[0],
      status: 'in_progress',
      hasReachedFinish: false
    };

    setAttempt(initialAttempt);
    setPhase('exam');
  };

  const handleSubmitExam = (finalAttempt: AttemptState) => {
    if (!examData) return;

    const newResults: QuestionResult[] = examData.questions.map(q => {
      const selected = finalAttempt.answersByQuestionId[q.id] || null;
      let status: 'correct' | 'incorrect' | 'unanswered' = 'unanswered';

      if (selected === null) {
        status = 'unanswered';
      } else if (selected === q.correctOptionId) {
        status = 'correct';
      } else {
        status = 'incorrect';
      }

      return {
        questionId: q.id,
        selectedOptionId: selected,
        correctOptionId: q.correctOptionId,
        answerStatus: status
      };
    });

    const correctCount = newResults.filter(r => r.answerStatus === 'correct').length;
    const incorrectCount = newResults.filter(r => r.answerStatus === 'incorrect').length;
    const unansweredCount = newResults.filter(r => r.answerStatus === 'unanswered').length;
    const percentage = (correctCount / examData.exam.totalQuestions) * 100;

    setResults(newResults);
    setSummary({
      totalQuestions: examData.exam.totalQuestions,
      correctCount,
      incorrectCount,
      unansweredCount,
      percentage
    });
    setAttempt({ ...finalAttempt, status: 'submitted' });
    setPhase('results');
  };

  const handleRestart = () => {
    setPhase('import');
    setExamData(null);
    setAttempt(null);
    setResults(null);
    setSummary(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-10 transition-all duration-300">
        <div className="flex items-center gap-3 group cursor-pointer" onClick={handleRestart}>
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-indigo-200 shadow-lg group-hover:scale-105 transition-transform duration-300">
            <span className="text-white font-black text-lg tracking-wider">EF</span>
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-700 to-violet-600 bg-clip-text text-transparent m-0 animate-in fade-in duration-500">
              ExamForge
            </h1>
            <p className="text-[10px] text-slate-400 font-medium tracking-wide m-0">Advanced Simulation Engine</p>
          </div>
        </div>
        {examData && (
          <div className="text-sm font-semibold bg-indigo-50/80 px-4 py-1.5 rounded-full text-indigo-700 border border-indigo-100 shadow-sm animate-in fade-in zoom-in-95 duration-300">
            {examData.exam.title}
          </div>
        )}
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {phase === 'import' && (
          <ExamImport onExamLoaded={handleExamLoaded} />
        )}

        {phase === 'overview' && examData && (
          <ExamOverview exam={examData} onStart={handleStartExam} onCancel={handleRestart} />
        )}

        {phase === 'exam' && examData && attempt && (
          <Examination
            exam={examData}
            initialAttempt={attempt}
            onSubmit={handleSubmitExam}
          />
        )}

        {phase === 'results' && examData && summary && attempt && results && (
          <ResultsSummaryView
            exam={examData}
            summary={summary}
            results={results}
            attempt={attempt}
            onReview={(f) => {
              setFilter(f);
              setPhase('review');
            }}
            onRestart={handleRestart}
          />
        )}

        {phase === 'review' && examData && attempt && results && (
          <QuestionReview
            exam={examData}
            attempt={attempt}
            results={results}
            initialFilter={filter}
            onBack={() => setPhase('results')}
          />
        )}
      </main>
    </div>
  );
}

export default App;
