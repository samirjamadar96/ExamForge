import React from 'react';
import { BookOpen, HelpCircle, CheckCircle, FileText, ArrowLeft } from 'lucide-react';
import type { ExamJson } from '../types.ts';

interface ExamOverviewProps {
  exam: ExamJson;
  onStart: () => void;
  onCancel: () => void;
}

const ExamOverview: React.FC<ExamOverviewProps> = ({ exam, onStart, onCancel }) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm animate-in fade-in zoom-in-95 duration-400">
      <div className="p-8 border-b border-slate-100">
        <button
          onClick={onCancel}
          className="text-slate-400 hover:text-slate-600 mb-6 flex items-center gap-1 text-sm font-medium transition-colors"
        >
          <ArrowLeft size={16} />
          Change Exam File
        </button>

        <h2 className="text-3xl font-bold mb-2">{exam.exam.title}</h2>
        <p className="text-slate-600 text-lg">{exam.exam.description || 'No description provided.'}</p>
      </div>

      <div className="p-8 bg-slate-50 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded-lg border border-slate-200 flex gap-4">
          <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded flex items-center justify-center shrink-0">
            <HelpCircle size={24} />
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Total Questions</div>
            <div className="text-2xl font-bold">{exam.exam.totalQuestions}</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200 flex gap-4">
          <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded flex items-center justify-center shrink-0">
            <CheckCircle size={24} />
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Question Type</div>
            <div className="text-2xl font-bold">Single Choice</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200 flex gap-4">
          <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded flex items-center justify-center shrink-0">
            <BookOpen size={24} />
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Source</div>
            <div className="text-lg font-bold truncate max-w-[200px]">{exam.extraction.sourceFileName}</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-slate-200 flex gap-4">
          <div className="w-10 h-10 bg-slate-50 text-slate-600 rounded flex items-center justify-center shrink-0">
            <FileText size={24} />
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Processed</div>
            <div className="text-lg font-bold">{new Date(exam.extraction.processedAt).toLocaleDateString()}</div>
          </div>
        </div>
      </div>

      <div className="p-8 border-t border-slate-100 flex flex-col items-center">
        <div className="bg-amber-50 border border-amber-100 p-4 rounded-lg mb-8 text-sm text-amber-800 flex gap-3 max-w-xl">
          <HelpCircle className="shrink-0" size={18} />
          <div>
            <p className="font-bold mb-1">Randomization Active</p>
            The order of these {exam.exam.totalQuestions} questions will be randomized for this attempt. Option order (A, B, C, D) will remain as in the original source.
          </div>
        </div>

        <button
          onClick={onStart}
          className="px-10 py-4 bg-indigo-600 hover:bg-indigo-700 text-white text-lg font-bold rounded-xl shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 active:shadow-md"
        >
          Start Examination
        </button>
      </div>
    </div>
  );
};

export default ExamOverview;
