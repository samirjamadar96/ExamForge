import React, { useState } from 'react';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { AlertCircle, CheckCircle, Info, X, Shuffle, List, Sparkles, FileText, FileJson, Download, Rocket } from 'lucide-react';
import type { ExamJson } from '../types.ts';

interface ExamImportProps {
  onExamLoaded: (exam: ExamJson) => void;
}

const ExamImport: React.FC<ExamImportProps> = ({ onExamLoaded }) => {
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<{ message: string; data: ExamJson } | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [countDialog, setCountDialog] = useState<ExamJson | null>(null);
  const [selectedCount, setSelectedCount] = useState<number | 'custom'>(25);
  const [customStart, setCustomStart] = useState<number>(1);
  const [customEnd, setCustomEnd] = useState<number>(25);

  const validateExam = async (json: any) => {
    setIsValidating(true);
    setError(null);
    setWarning(null);

    try {
      // 1. Fetch the schema
      const response = await fetch('/exam.schema.json');
      if (!response.ok) throw new Error('Could not load exam schema from server.');
      const schema = await response.json();

      // 2. Initialize Ajv
      const ajv = new Ajv({ allErrors: true, strict: false });
      addFormats(ajv);
      const validate = ajv.compile(schema);

      // 3. Validate against schema
      const valid = validate(json);
      if (!valid) {
        const errors = validate.errors?.map(e => `${e.instancePath || 'Root'} ${e.message}`).join(', ');
        throw new Error(`Schema validation failed: ${errors}`);
      }

      // 4. Cross-field validation
      const exam = json as ExamJson;
      if (exam.exam.totalQuestions !== exam.questions.length) {
        throw new Error('Total question count in metadata does not match actual questions list.');
      }

      const qIds = new Set(exam.questions.map(q => q.id));
      if (qIds.size !== exam.questions.length) {
        throw new Error('Duplicate question IDs found in exam file.');
      }

      // 5. Check for needs_review
      const needsReview = exam.questions.filter(q => q.reviewStatus === 'needs_review');
      if (needsReview.length > 0) {
        setWarning({
          message: `This exam contains ${needsReview.length} questions marked "needs_review". Would you like to proceed anyway?`,
          data: exam
        });
        return false;
      }

      // 6. Success -> Open count dialog instead of directly calling onExamLoaded
      setCountDialog(exam);
      return false;
    } catch (err: any) {
      setError(err.message);
      return false;
    } finally {
      setIsValidating(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.json')) {
      setError('Please select a valid .json file.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        await validateExam(json);
      } catch {
        setError('Invalid JSON format.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleStartWithCount = () => {
    if (!countDialog) return;

    let questionsToUse = [...countDialog.questions];

    // Fisher-Yates shuffle all questions
    const shuffled = [...questionsToUse];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    let finalQuestions = shuffled;
    if (selectedCount !== 'custom') {
      finalQuestions = shuffled.slice(0, selectedCount as number);
    } else {
      const startIdx = Math.max(1, customStart) - 1;
      const endIdx = Math.min(countDialog.questions.length, customEnd);
      if (startIdx < endIdx) {
        const sliced = countDialog.questions.slice(startIdx, endIdx);
        const customShuffled = [...sliced];
        for (let i = customShuffled.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [customShuffled[i], customShuffled[j]] = [customShuffled[j], customShuffled[i]];
        }
        finalQuestions = customShuffled;
      }
    }

    const finalExam: ExamJson = {
      ...countDialog,
      exam: {
        ...countDialog.exam,
        totalQuestions: finalQuestions.length
      },
      questions: finalQuestions
    };

    onExamLoaded(finalExam);
    setCountDialog(null);
  };

  const loadDemo = async () => {
    setIsValidating(true);
    try {
      const response = await fetch('/samples/demo.json');
      if (!response.ok) throw new Error('Could not load demo dataset.');
      const json = await response.json();
      await validateExam(json);
    } catch (err: any) {
      setError('Failed to load demo: ' + err.message);
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-10 shadow-sm max-w-xl mx-auto text-slate-800 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="relative w-20 h-20 bg-gradient-to-br from-indigo-600 to-violet-600 text-white rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-indigo-200 group/animate">
        {/* Animated spinning halo */}
        <div className="absolute inset-0 rounded-2xl border-2 border-dashed border-indigo-300 animate-[spin_8s_linear_infinite]"></div>
        {/* Floating rocket icon */}
        <Rocket size={36} className="relative z-10 animate-bounce-slow" />
        {/* Floating particles */}
        <div className="absolute -top-1 -right-1 w-2 h-2 bg-amber-400 rounded-full animate-ping-slow"></div>
        <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-emerald-400 rounded-full animate-ping-slow delay-500"></div>
        <div className="absolute -top-2 left-4 w-1.5 h-1.5 bg-sky-400 rounded-full animate-ping-slow delay-1000"></div>
      </div>
      <h2 className="text-2xl font-bold mb-2 text-slate-900 tracking-tight text-center">Launch Assessment</h2>
      <p className="text-slate-500 mb-8 text-center text-sm leading-relaxed">
        Upload your certified ExamForge JSON dataset to initialize a randomized simulation and evaluation session.
      </p>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-6 flex items-start gap-3 text-left animate-in fade-in zoom-in-95 duration-200">
          <AlertCircle className="shrink-0 mt-0.5 text-red-500" size={18} />
          <div className="text-sm font-medium whitespace-pre-line leading-relaxed">{error}</div>
        </div>
      )}

      {warning && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl mb-6 text-left animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-start gap-3 mb-4">
            <Info className="shrink-0 mt-0.5 text-amber-600" size={18} />
            <div className="text-sm font-medium leading-relaxed">{warning.message}</div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                const data = warning.data;
                setWarning(null);
                setCountDialog(data);
              }}
              className="px-4 py-2 bg-amber-600 text-white text-sm font-semibold rounded-lg hover:bg-amber-700 transition-colors shadow-sm active:scale-95 duration-150"
            >
              Proceed Anyway
            </button>
            <button
              onClick={() => setWarning(null)}
              className="px-4 py-2 bg-white border border-amber-300 text-amber-800 text-sm font-semibold rounded-lg hover:bg-amber-50 transition-colors active:scale-95 duration-150"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        <label className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-indigo-200 bg-indigo-50/30 rounded-2xl hover:border-indigo-400 hover:bg-indigo-50/80 transition-all duration-300 cursor-pointer group shadow-sm hover:shadow-md">
          <input
            type="file"
            className="hidden"
            accept=".json"
            onChange={handleFileChange}
            disabled={isValidating}
          />
          <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-100 flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300 mb-3">
            <div className="absolute inset-0 rounded-2xl border-2 border-indigo-300 animate-ping-slow opacity-60"></div>
            <Download size={26} className="relative z-10 animate-float" />
            <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-400 rounded-full animate-ping-slow"></div>
          </div>
          <span className="font-semibold text-slate-800 text-base mb-1 group-hover:text-slate-900 transition-colors">
            {isValidating ? 'Validating schema...' : 'Load Certified Dataset'}
          </span>
          <span className="text-xs text-slate-500">Browse your certified exam JSON file</span>
        </label>

        <button
          onClick={loadDemo}
          disabled={isValidating}
          className="w-full py-3 flex items-center justify-center gap-2 bg-indigo-600 text-white text-sm font-bold rounded-xl hover:bg-indigo-700 transition-colors shadow-md hover:shadow-indigo-200"
        >
          <Sparkles size={16} />
          Try Demo Exam
        </button>
      </div>

      <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-slate-400 font-medium">
        <CheckCircle size={14} className="text-emerald-500" />
        <span>Instant auto-validation & structure verification</span>
      </div>

      {/* How to generate JSON guide */}
      <div className="mt-6 bg-gradient-to-br from-indigo-50 via-blue-50 to-sky-50 border border-indigo-100 rounded-2xl p-5 text-left">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-indigo-200">
            <Sparkles size={18} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 mb-1.5">Don't have an exam JSON yet?</h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-3">
              ExamForge uses a certified <strong>JSON dataset</strong> format. To generate one, simply pass your source <strong>PDF document</strong> to the dedicated <strong>ExamForge PDF Export Agent</strong> inside your AI assistant. It will transform every question, option, and answer into a ready-to-use JSON file.
            </p>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 bg-white border border-indigo-100 text-indigo-700 text-[11px] font-semibold px-3 py-1.5 rounded-lg shadow-sm">
                <FileText size={13} />
                Input: PDF
              </span>
              <span className="text-slate-400 text-xs">→</span>
              <span className="inline-flex items-center gap-1.5 bg-white border border-emerald-100 text-emerald-700 text-[11px] font-semibold px-3 py-1.5 rounded-lg shadow-sm">
                <Sparkles size={13} />
                Agent converts
              </span>
              <span className="text-slate-400 text-xs">→</span>
              <span className="inline-flex items-center gap-1.5 bg-white border border-blue-100 text-blue-700 text-[11px] font-semibold px-3 py-1.5 rounded-lg shadow-sm">
                <FileJson size={13} />
                Output: JSON
              </span>
            </div>
            <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-500">
              <Info size={13} className="text-indigo-500" />
              <span>Full step-by-step instructions are available in the project <a href="https://github.com/" target="_blank" rel="noopener noreferrer" className="text-indigo-600 font-semibold underline decoration-indigo-300 underline-offset-2 hover:text-indigo-800">README</a>.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Count Dialog Modal */}
      {countDialog && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-8 max-w-md w-full shadow-xl text-left animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2 text-indigo-600 font-bold text-lg">
                <List size={22} />
                <span>Configure Exam Questions</span>
              </div>
              <button
                onClick={() => setCountDialog(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mb-6">
              <p className="text-slate-600 text-sm mb-2">
                Exam loaded successfully! Total available questions in file: <strong className="text-slate-900">{countDialog.questions.length}</strong>.
              </p>
              <p className="text-slate-500 text-xs">
                Select how many questions you want in your exam. Questions will be shuffled before starting.
              </p>
            </div>

            <div className="space-y-3 mb-6">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-2">
                Select Question Count
              </label>

              <div className="grid grid-cols-3 gap-2">
                {[25, 50, 75].map((cnt) => (
                  countDialog.questions.length >= cnt && (
                    <button
                      key={cnt}
                      onClick={() => setSelectedCount(cnt)}
                      className={`py-3 px-4 rounded-xl border text-sm font-semibold transition-all flex flex-col items-center justify-center gap-1 ${
                        selectedCount === cnt
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-100'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
                      }`}
                    >
                      <span>{cnt}</span>
                      <span className="text-[10px] font-normal opacity-80">Questions</span>
                    </button>
                  )
                ))}
              </div>

              {/* All / Custom Option button */}
              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedCount(countDialog.questions.length)}
                  className={`flex-1 py-3 px-4 rounded-xl border text-sm font-semibold transition-all ${
                    selectedCount === countDialog.questions.length
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-100'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
                  }`}
                >
                  All ({countDialog.questions.length})
                </button>
                <button
                  onClick={() => setSelectedCount('custom')}
                  className={`flex-1 py-3 px-4 rounded-xl border text-sm font-semibold transition-all ${
                    selectedCount === 'custom'
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-100'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
                  }`}
                >
                  Custom Range
                </button>
              </div>

              {selectedCount === 'custom' && (
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mt-3 space-y-3">
                  <div className="text-xs font-medium text-slate-600">Enter Start and End question numbers (1 to {countDialog.questions.length}):</div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">Start</label>
                      <input
                        type="number"
                        min={1}
                        max={countDialog.questions.length}
                        value={customStart}
                        onChange={(e) => setCustomStart(parseInt(e.target.value) || 1)}
                        className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-indigo-600"
                      />
                    </div>
                    <span className="text-slate-400 mt-5">to</span>
                    <div className="flex-1">
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">End</label>
                      <input
                        type="number"
                        min={1}
                        max={countDialog.questions.length}
                        value={customEnd}
                        onChange={(e) => setCustomEnd(parseInt(e.target.value) || countDialog.questions.length)}
                        className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-indigo-600"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleStartWithCount}
                className="flex-1 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-100 flex items-center justify-center gap-2"
              >
                <Shuffle size={18} />
                <span>Start Shuffled Exam</span>
              </button>
              <button
                onClick={() => setCountDialog(null)}
                className="px-5 py-3 bg-white border border-slate-200 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExamImport;
