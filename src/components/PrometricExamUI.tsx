import React, { useState, useEffect, useRef } from 'react';
import {
  Flag,
  Calculator as CalcIcon,
  FileSpreadsheet,
  ExternalLink,
  Pause,
  Play,
  Info,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  AlertTriangle,
  Lock,
  Sparkles,
  CheckCircle,
  XCircle,
  Lightbulb,
  Moon,
  Sun,
} from 'lucide-react';
import { Question, ExamSession } from '../types';
import { PrometricCalculator } from './PrometricCalculator';
import { TimeValueTablesModal } from './TimeValueTablesModal';

interface Props {
  session: ExamSession;
  questions: Question[];
  isDark: boolean;
  onToggleDark: () => void;
  candidateName: string;
  candidateId: string;
  isPremium: boolean;
  freeCount: number;
  onAnswerQuestion: (questionId: string, optionId: 'A' | 'B' | 'C' | 'D') => void;
  onToggleFlag: (questionId: string) => void;
  onToggleStrikethrough: (questionId: string, optionId: string) => void;
  onUpdateNotes: (questionId: string, note: string) => void;
  onEndExam: () => void;
  onOpenUpgradeModal: () => void;
  onOpenPaywall349?: () => void;
  onExitToDashboard: () => void;
  onActiveQuestionChange?: (question: Question | null, userAnswer?: string) => void;
}

function formatHHMMSS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function getQuestionLosBadge(q: Question): string {
  const sub = q.subtopic.toLowerCase();
  if (sub.includes('responsibility')) return '1C2a';
  if (sub.includes('absorption')) return '1D1a';
  if (sub.includes('variance')) return '1C1b';
  if (sub.includes('budget')) return '1B5a';
  if (sub.includes('coso') || sub.includes('control')) return '1E1b';
  if (sub.includes('inventory') || sub.includes('lcnrv')) return '1A2b';
  if (sub.includes('joint')) return '1D2c';
  if (sub.includes('data') || sub.includes('analytics')) return '1F3a';
  if (sub.includes('transfer')) return '1C2c';
  if (sub.includes('lease')) return '1A2d';
  if (sub.includes('ratio') || sub.includes('dupont')) return '2A2a';
  if (sub.includes('capital') || sub.includes('npv')) return '2E1b';
  if (sub.includes('cvp') || sub.includes('breakeven')) return '2C1a';
  return q.subtopic;
}

function getMcqCode(q: Question, idx: number): string {
  if (q.id === 'cma-p1-008') return 'MCQ-13053';
  const match = q.id.match(/(\d+)$/);
  const num = match ? parseInt(match[1], 10) : idx + 1;
  return `MCQ-${13045 + num}`;
}

export const PrometricExamUI: React.FC<Props> = ({
  session,
  questions,
  isDark,
  onToggleDark,
  isPremium,
  freeCount,
  onAnswerQuestion,
  onToggleFlag,
  onToggleStrikethrough,
  onEndExam,
  onOpenUpgradeModal,
  onOpenPaywall349,
  onExitToDashboard,
  onActiveQuestionChange,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [showTimerInfo, setShowTimerInfo] = useState(false);
  const [questionElapsedSeconds, setQuestionElapsedSeconds] = useState<Record<string, number>>({});
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [isTvmTablesOpen, setIsTvmTablesOpen] = useState(false);
  const [showConfirmEnd, setShowConfirmEnd] = useState(false);
  const [showPaywall349Modal, setShowPaywall349Modal] = useState(false);
  const [showExplanation, setShowExplanation] = useState(session.mode === 'practice-immediate');

  const railScrollRef = useRef<HTMLDivElement | null>(null);
  const activeButtonRef = useRef<HTMLButtonElement | null>(null);

  const currentQ = questions[currentIndex];
  const isLastQuestion = currentIndex === questions.length - 1;
  const partLabel = session.part === 'part2' ? 'P2' : 'P1';

  const userAnswer = currentQ ? session.userAnswers[currentQ.id] : undefined;
  const isFlagged = currentQ ? session.flaggedQuestionIds.includes(currentQ.id) : false;
  const strikedList = currentQ ? session.strikethroughs[currentQ.id] || [] : [];
  const isAnswerWrong = userAnswer && currentQ && userAnswer !== currentQ.correctOption;
  const isAnswerCorrect = userAnswer && currentQ && userAnswer === currentQ.correctOption;

  const answeredInSession = Object.keys(session.userAnswers).length;
  const effectiveFreeUsed = Math.max(freeCount, answeredInSession);
  const progressPct =
    questions.length > 0 ? Math.round((answeredInSession / questions.length) * 100) : 0;

  const onActiveQuestionChangeRef = useRef(onActiveQuestionChange);
  onActiveQuestionChangeRef.current = onActiveQuestionChange;

  // Live running per-question elapsed timer (00:00:00 format), pauses when paused or paywall is visible
  useEffect(() => {
    if (session.submitted || isPaused || showPaywall349Modal || showConfirmEnd || !currentQ) {
      return;
    }
    const qId = currentQ.id;
    const interval = setInterval(() => {
      setQuestionElapsedSeconds((prev) => ({
        ...prev,
        [qId]: (prev[qId] || 0) + 1,
      }));
    }, 1000);
    return () => clearInterval(interval);
  }, [session.submitted, isPaused, showPaywall349Modal, showConfirmEnd, currentQ?.id]);

  // Synchronize active question with parent & AI tutor
  useEffect(() => {
    if (currentQ) {
      onActiveQuestionChangeRef.current?.(currentQ, userAnswer);
    } else {
      onActiveQuestionChangeRef.current?.(null);
    }
  }, [currentQ?.id, userAnswer]);

  // Keep active question pill scrolled into view on the left rail
  useEffect(() => {
    activeButtonRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [currentIndex]);

  if (!currentQ) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 bg-white text-slate-700">
        <div className="text-center space-y-3">
          <p className="text-sm font-semibold">No questions loaded for this session.</p>
          <button
            onClick={onExitToDashboard}
            className="px-4 py-2 bg-[#76B82A] text-white rounded font-semibold text-sm cursor-pointer"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const triggerPaywall349 = () => {
    setIsPaused(true);
    setShowPaywall349Modal(true);
  };

  const handleOptionClick = (optId: 'A' | 'B' | 'C' | 'D') => {
    if (session.submitted || isPaused) return;
    if (!isPremium && effectiveFreeUsed >= 10 && !session.userAnswers[currentQ.id]) {
      triggerPaywall349();
      return;
    }
    onAnswerQuestion(currentQ.id, optId);
  };

  const handleSelectQuestion = (targetIdx: number) => {
    if (targetIdx < 0 || targetIdx >= questions.length) return;
    const targetQ = questions[targetIdx];
    const targetAlreadyAnswered = Boolean(targetQ && session.userAnswers[targetQ.id]);

    // Gate question #11+ (index >= 10) or any new unanswered question after 10 free questions
    if (!isPremium && (targetIdx >= 10 || (effectiveFreeUsed >= 10 && !targetAlreadyAnswered))) {
      triggerPaywall349();
      return;
    }

    setCurrentIndex(targetIdx);
  };

  const handleNext = () => {
    // Once a free user completes their 10th question and clicks Next >, OR tries to advance to question #11
    if (!isPremium && (effectiveFreeUsed >= 10 || currentIndex + 1 >= 10)) {
      triggerPaywall349();
      return;
    }

    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setShowConfirmEnd(true);
    }
  };

  const handleBack = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const scrollRailBy = (delta: number) => {
    railScrollRef.current?.scrollBy({ top: delta, behavior: 'smooth' });
  };

  const currentElapsed = questionElapsedSeconds[currentQ.id] || 0;

  return (
    <div
      className={`min-h-screen h-screen flex flex-col font-sans overflow-hidden ${
        isDark ? 'bg-slate-950 text-slate-100' : 'bg-white text-slate-900'
      }`}
    >
      {/* =========================================================================
          1. TOP DARK HEADER BAR (#3A3F42)
         ========================================================================= */}
      <header className="bg-[#3A3F42] text-white px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-3 shrink-0 select-none">
        {/* Left: Question & Section */}
        <div className="flex flex-col leading-tight min-w-[110px]">
          <div className="text-xs sm:text-sm font-normal text-slate-200">
            Question: <span className="font-bold text-white">{currentIndex + 1}</span>
          </div>
          <div className="text-xs sm:text-sm font-normal text-slate-200 mt-0.5">
            Section: <span className="font-bold text-white">1</span>
          </div>
        </div>

        {/* Center-Left: Pause/Resume + Question Time Elapsed */}
        <div className="flex items-center gap-2.5 relative">
          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            title={isPaused ? 'Resume Test Timer' : 'Pause Test Timer'}
            aria-label={isPaused ? 'Resume Test Timer' : 'Pause Test Timer'}
            className="p-1.5 rounded hover:bg-white/10 text-white transition-colors cursor-pointer"
          >
            {isPaused ? <Play className="w-5 h-5 fill-white" /> : <Pause className="w-5 h-5 fill-white" />}
          </button>
          <div className="flex flex-col leading-tight">
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-100">
              <span>Question Time Elapsed</span>
              <button
                type="button"
                onClick={() => setShowTimerInfo((prev) => !prev)}
                aria-label="Question timer information"
                className="text-slate-300 hover:text-white cursor-pointer"
              >
                <Info className="w-3.5 h-3.5" />
              </button>
            </div>
            <div
              data-testid="question-elapsed-timer"
              className="font-mono text-xs sm:text-sm font-bold tracking-wider text-white mt-0.5"
            >
              {formatHHMMSS(currentElapsed)}
            </div>
          </div>

          {showTimerInfo && (
            <div className="absolute top-full left-0 mt-1.5 z-40 w-64 p-2.5 rounded bg-slate-900 border border-slate-600 text-[11px] text-slate-200 shadow-xl">
              Tracks elapsed time on the current question. Target CMA pacing is 1:48 (00:01:48) per MCQ.
            </div>
          )}
        </div>

        {/* Center-Right: Pill Progress Bar + Progress Label */}
        <div className="flex flex-col items-center justify-center min-w-[140px] sm:min-w-[190px]">
          <div className="w-36 sm:w-48 h-4 rounded-full bg-[#3A3F42] border-2 border-white p-0.5 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#76B82A] transition-all duration-300"
              style={{ width: `${Math.max(progressPct, progressPct > 0 ? 6 : 0)}%` }}
            />
          </div>
          <span className="text-[11px] sm:text-xs font-medium text-slate-100 mt-1">
            Progress {progressPct}%
          </span>
        </div>

        {/* Right: Finish Test Button */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleDark}
            aria-label={isDark ? 'Switch to Light Canvas' : 'Switch to Dark Canvas'}
            title={isDark ? 'Classic White Prometric Canvas' : 'Dark Mode'}
            className="p-2 rounded bg-white/10 hover:bg-white/20 text-slate-200 cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setShowConfirmEnd(true)}
            className="px-4 sm:px-6 py-2 rounded bg-[#F5F3E7] hover:bg-[#EAE5CE] text-[#2B3035] font-semibold text-xs sm:text-sm shadow-xs transition-colors cursor-pointer"
          >
            Finish Test
          </button>
        </div>
      </header>

      {/* =========================================================================
          2. SECONDARY LIME/OLIVE GREEN SUB-HEADER BAR (#76B82A)
         ========================================================================= */}
      <div className="bg-[#76B82A] text-white px-4 py-1.5 flex items-center justify-between text-xs sm:text-sm font-bold shrink-0 select-none shadow-2xs">
        <div>Practice Test | {partLabel}</div>
        <div data-testid="question-id-badge" className="font-semibold tracking-wide">
          {getMcqCode(currentQ, currentIndex)}
        </div>
      </div>

      {/* =========================================================================
          3. BODY AREA: LEFT VERTICAL NAVIGATOR RAIL + MAIN WHITE QUESTION CANVAS
         ========================================================================= */}
      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        {/* Left Vertical Question Navigator Rail */}
        <aside
          aria-label="Question Navigator"
          className={`w-[72px] sm:w-[92px] shrink-0 border-r flex items-stretch select-none overflow-x-hidden ${
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-[#F0F2F5] border-slate-300'
          }`}
        >
          {/* Decorative Prometric Left Index Track Indicator */}
          <div
            className={`hidden sm:flex w-6 shrink-0 flex-col items-center pt-2 border-r ${
              isDark ? 'bg-slate-950 border-slate-800 text-slate-400' : 'bg-white border-slate-200 text-slate-700'
            }`}
          >
            <span className="text-[11px] font-semibold mb-1.5 tabular-nums">{currentIndex + 1}</span>
            <div className="w-2 h-24 rounded-full bg-slate-300 dark:bg-slate-700 relative overflow-hidden">
              <div
                className="w-full bg-slate-500 dark:bg-slate-400 rounded-full transition-all"
                style={{
                  height: `${Math.max(18, Math.round(100 / Math.max(1, questions.length)))}%`,
                  marginTop: `${Math.round(
                    (currentIndex / Math.max(1, questions.length - 1)) * 75
                  )}%`,
                }}
              />
            </div>
          </div>

          {/* Numbered Green Buttons Column */}
          <div className="flex-1 flex flex-col items-center py-2 px-1 min-h-0 overflow-x-hidden">
            <button
              type="button"
              onClick={() => scrollRailBy(-140)}
              aria-label="Scroll questions up"
              className="w-9 h-7 rounded-sm bg-[#76B82A] hover:bg-[#65A121] text-white flex items-center justify-center shrink-0 mb-1.5 shadow-2xs cursor-pointer transition-colors"
            >
              <ChevronUp className="w-4 h-4 stroke-[3]" />
            </button>

            <div
              ref={railScrollRef}
              data-testid="question-rail-scroll"
              className="flex-1 w-full overflow-y-auto overflow-x-hidden flex flex-col items-center gap-1.5 py-0.5 px-2 scrollbar-none no-scrollbar"
            >
              {questions.map((q, idx) => {
                const isActive = idx === currentIndex;
                const isAnswered = Boolean(session.userAnswers[q.id]);
                const qFlagged = session.flaggedQuestionIds.includes(q.id);
                const isLockedByFreeLimit =
                  !isPremium && (idx >= 10 || (effectiveFreeUsed >= 10 && !isAnswered));

                return (
                  <button
                    key={q.id}
                    ref={isActive ? activeButtonRef : null}
                    type="button"
                    onClick={() => handleSelectQuestion(idx)}
                    aria-label={`Question ${idx + 1}${qFlagged ? ', flagged' : ''}${
                      isLockedByFreeLimit ? ', locked' : ''
                    }`}
                    className={`relative w-9 h-7 rounded-sm text-xs font-bold tabular-nums flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#5B951D] text-white border-2 border-[#3A3F42] dark:border-white shadow-sm'
                        : isAnswered
                        ? 'bg-[#5A931D] text-white opacity-95'
                        : 'bg-[#76B82A] hover:bg-[#66A422] text-white'
                    }`}
                  >
                    <span>{idx + 1}</span>
                    {/* Active right-pointing pointer matching reference screenshot */}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute -right-[7px] top-1/2 -translate-y-1/2 w-0 h-0 border-y-[4px] border-y-transparent border-l-[5px] border-l-[#3A3F42] dark:border-l-white"
                      />
                    )}
                    {/* Flagged indicator badge */}
                    {qFlagged && (
                      <span
                        title="Marked for Review"
                        className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-amber-400 border border-slate-900"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => scrollRailBy(140)}
              aria-label="Scroll questions down"
              className="w-9 h-7 rounded-sm bg-[#76B82A] hover:bg-[#65A121] text-white flex items-center justify-center shrink-0 mt-1.5 shadow-2xs cursor-pointer transition-colors"
            >
              <ChevronDown className="w-4 h-4 stroke-[3]" />
            </button>
          </div>
        </aside>

        {/* Main White Question Canvas */}
        <main
          className={`flex-1 overflow-y-auto px-4 sm:px-8 py-4 sm:py-6 ${
            isDark ? 'bg-slate-950' : 'bg-white'
          }`}
        >
          <div className="max-w-5xl mx-auto space-y-4">
            {/* Top Metadata Pills */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    isDark ? 'bg-slate-800 text-slate-200' : 'bg-[#EAECEF] text-slate-700'
                  }`}
                >
                  LOS: {getQuestionLosBadge(currentQ)}
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    isDark ? 'bg-teal-950/70 text-teal-300' : 'bg-[#DCEFF0] text-[#285A5E]'
                  }`}
                >
                  Skill Level: A
                </span>
              </div>

              {!isPremium && (
                <button
                  type="button"
                  onClick={onOpenPaywall349 || onOpenUpgradeModal}
                  className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
                >
                  Free Quota: {Math.min(10, effectiveFreeUsed)}/10 Qs • Unlock Unlimited (₹349)
                </button>
              )}
            </div>

            {/* Question Stem Box (#F3F5F8) */}
            <div
              className={`rounded p-4 sm:p-5 border ${
                isDark
                  ? 'bg-slate-900 border-slate-800 text-slate-100'
                  : 'bg-[#F3F5F8] border-slate-200/80 text-slate-900'
              }`}
            >
              <p className="text-sm sm:text-[15px] leading-relaxed whitespace-pre-line">
                {currentQ.scenario}
              </p>

              {/* Optional Exhibit Table */}
              {currentQ.tableData && (
                <div
                  className={`my-4 overflow-x-auto rounded border p-3 ${
                    isDark
                      ? 'border-slate-700 bg-slate-950 text-slate-100'
                      : 'border-slate-300 bg-white text-slate-900'
                  }`}
                >
                  {currentQ.tableData.title && (
                    <h4 className="text-xs font-bold mb-2 font-mono text-slate-700 dark:text-sky-300">
                      {currentQ.tableData.title}
                    </h4>
                  )}
                  <table className="w-full text-xs text-left border-collapse">
                    <thead>
                      <tr
                        className={`border-b font-semibold ${
                          isDark
                            ? 'border-slate-700 bg-slate-800 text-slate-200'
                            : 'border-slate-300 bg-slate-100 text-slate-800'
                        }`}
                      >
                        {currentQ.tableData.headers.map((h, hIdx) => (
                          <th
                            key={hIdx}
                            className="py-1.5 px-3 border-r last:border-none border-slate-300 dark:border-slate-700"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono">
                      {currentQ.tableData.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`py-1.5 px-3 border-r last:border-none border-slate-200 dark:border-slate-800 ${
                                cIdx > 0 ? 'text-right' : ''
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {currentQ.questionText && (
                <p className="mt-3 text-sm sm:text-[15px] leading-relaxed font-medium">
                  {currentQ.questionText}
                </p>
              )}
            </div>

            {/* Built-in Exam Tools: Calculator & Time Value Tables */}
            <div className="flex flex-col items-start gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setIsCalculatorOpen((prev) => !prev)}
                className={`min-w-[215px] px-3.5 py-2 rounded border text-sm font-medium flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                  isDark
                    ? 'bg-slate-900 border-slate-600 text-slate-200 hover:bg-slate-800'
                    : 'bg-white border-slate-400 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <CalcIcon className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                  <span>Calculator</span>
                </span>
                <ExternalLink className="w-4 h-4 text-slate-600 dark:text-slate-300" />
              </button>

              <button
                type="button"
                onClick={() => setIsTvmTablesOpen(true)}
                className={`min-w-[215px] px-3.5 py-2 rounded border text-sm font-medium flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                  isDark
                    ? 'bg-slate-900 border-slate-600 text-slate-200 hover:bg-slate-800'
                    : 'bg-white border-slate-400 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <FileSpreadsheet className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                  <span>Time Value Tables</span>
                </span>
                <ExternalLink className="w-4 h-4 text-slate-600 dark:text-slate-300" />
              </button>
            </div>

            {/* Answer Options (A., B., C., D.) */}
            <div
              className="space-y-3 pt-2"
              role="radiogroup"
              aria-label="Multiple choice answers"
            >
              {currentQ.options.map((opt) => {
                const isSelected = userAnswer === opt.id;
                const isStriked = strikedList.includes(opt.id);

                return (
                  <div key={opt.id} className="flex items-center gap-3">
                    <span className="w-6 text-sm font-bold text-slate-900 dark:text-slate-100 shrink-0">
                      {opt.id}.
                    </span>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => handleOptionClick(opt.id)}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        onToggleStrikethrough(currentQ.id, opt.id);
                      }}
                      className={`flex-1 text-left px-4 py-3 border-2 transition-colors cursor-pointer text-sm ${
                        isSelected
                          ? 'border-[#5E9C1E] bg-[#EEF7E3] dark:border-[#76B82A] dark:bg-[#76B82A]/20 font-semibold text-slate-950 dark:text-white'
                          : isStriked
                          ? 'border-dashed border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900/50 text-slate-400 line-through'
                          : isDark
                          ? 'border-slate-600 bg-slate-900 hover:bg-slate-800 text-slate-100'
                          : 'border-[#595F66] bg-white hover:bg-slate-50 text-slate-900'
                      }`}
                    >
                      {opt.text}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Immediate Feedback & Step-by-Step Solution in Study & Practice Mode */}
            {session.mode === 'practice-immediate' && userAnswer && (
              <div className="pt-4 space-y-3">
                {isAnswerCorrect && (
                  <div className="p-3.5 rounded border bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-700 flex items-center gap-2.5 text-sm text-emerald-900 dark:text-emerald-200 font-semibold">
                    <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>Correct! Option {currentQ.correctOption} is the right answer.</span>
                  </div>
                )}

                {isAnswerWrong && (
                  <div className="space-y-2.5">
                    <div className="p-3.5 rounded border bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 flex items-start gap-2.5 text-xs sm:text-sm text-rose-900 dark:text-rose-100">
                      <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold uppercase text-xs mb-1">
                          Why Option {userAnswer} is Incorrect:
                        </div>
                        <p>{currentQ.explanation.distractorAnalysis[userAnswer]}</p>
                      </div>
                    </div>
                    <div className="p-3.5 rounded border bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-700 flex items-start gap-2.5 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
                      <Lightbulb className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold uppercase text-xs mb-1">
                          Hint (Correct Answer: Option {currentQ.correctOption}):
                        </div>
                        <p>{currentQ.conciseHint}</p>
                      </div>
                    </div>
                  </div>
                )}

                <div
                  className={`rounded border overflow-hidden ${
                    isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setShowExplanation((prev) => !prev)}
                    className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#76B82A]" />
                      <span>Step-by-Step Solution & Calculation Logic</span>
                    </span>
                    <span className="text-[#5E9C1E] dark:text-[#76B82A]">
                      {showExplanation ? 'Hide' : 'Show'}
                    </span>
                  </button>
                  {showExplanation && (
                    <div className="p-4 space-y-3 text-xs sm:text-sm">
                      <p className="text-slate-700 dark:text-slate-300">
                        <strong>Summary:</strong> {currentQ.explanation.summary}
                      </p>
                      <div className="space-y-2">
                        {currentQ.explanation.steps.map((st, idx) => (
                          <div
                            key={idx}
                            className="p-3 rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 space-y-1"
                          >
                            <div className="font-bold text-xs text-slate-900 dark:text-slate-100">
                              {st.stepTitle}
                            </div>
                            <p className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-line">
                              {st.detail}
                            </p>
                            {st.mathFormula && (
                              <div className="font-mono text-xs px-2 py-1 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 inline-block font-bold">
                                {st.mathFormula}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </main>

        {/* Paused Overlay (when user manually pauses test without paywall) */}
        {isPaused && !showPaywall349Modal && (
          <div className="absolute inset-0 z-30 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl shadow-2xl p-6 max-w-sm w-full text-center space-y-4">
              <Pause className="w-10 h-10 text-[#76B82A] mx-auto" />
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Test Paused</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                  Your question timer is paused. Click Resume when you are ready to continue.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsPaused(false)}
                className="w-full py-2.5 px-4 rounded bg-[#76B82A] hover:bg-[#65A121] text-white font-bold text-sm cursor-pointer"
              >
                Resume Test
              </button>
            </div>
          </div>
        )}
      </div>

      {/* =========================================================================
          4. BOTTOM DARK FOOTER BAR (#3A3F42)
         ========================================================================= */}
      <footer className="bg-[#3A3F42] px-4 py-2 flex items-center justify-end gap-2.5 shrink-0 select-none">
        <button
          type="button"
          onClick={() => onToggleFlag(currentQ.id)}
          title={isFlagged ? 'Remove Flag for Review' : 'Flag for Review'}
          aria-label={isFlagged ? 'Remove Flag for Review' : 'Flag for Review'}
          className={`px-3.5 py-2 rounded flex items-center justify-center transition-colors cursor-pointer ${
            isFlagged
              ? 'bg-amber-400 hover:bg-amber-500 text-slate-950'
              : 'bg-[#76B82A] hover:bg-[#65A121] text-white'
          }`}
        >
          <Flag className={`w-4 h-4 ${isFlagged ? 'fill-slate-950' : 'fill-white'}`} />
        </button>

        <button
          type="button"
          onClick={handleBack}
          disabled={currentIndex === 0}
          className={`px-4 py-1.5 rounded text-xs sm:text-sm font-semibold flex items-center gap-1 transition-colors ${
            currentIndex === 0
              ? 'bg-[#4E5458] text-slate-300/60 cursor-not-allowed'
              : 'bg-[#5E656A] hover:bg-[#6E767B] text-white cursor-pointer'
          }`}
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <button
          type="button"
          onClick={handleNext}
          className="px-4 py-1.5 rounded bg-[#76B82A] hover:bg-[#65A121] text-white text-xs sm:text-sm font-bold flex items-center gap-1 transition-colors cursor-pointer"
        >
          <span>{isLastQuestion ? 'Finish' : 'Next'}</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </footer>

      {/* =========================================================================
          5. FLOATING TOOLS & MODALS
         ========================================================================= */}
      <PrometricCalculator
        isOpen={isCalculatorOpen}
        onClose={() => setIsCalculatorOpen(false)}
        isDark={isDark}
      />

      <TimeValueTablesModal
        isOpen={isTvmTablesOpen}
        onClose={() => setIsTvmTablesOpen(false)}
        isDark={isDark}
      />

      {/* Finish Test Confirmation Modal */}
      {showConfirmEnd && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          role="dialog"
          aria-label="Confirm Finish Test"
        >
          <div className="w-full max-w-md p-6 rounded-xl shadow-2xl border bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700">
            <div className="flex items-center gap-3 text-amber-600 mb-3">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Finish Test?
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
              You have answered {answeredInSession} of {questions.length} questions.
              {session.flaggedQuestionIds.length > 0 && (
                <span className="block mt-1 font-semibold text-amber-600 dark:text-amber-400">
                  Notice: {session.flaggedQuestionIds.length} question(s) are flagged for review.
                </span>
              )}
            </p>
            <div className="flex flex-wrap justify-end gap-2 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setShowConfirmEnd(false)}
                className="px-3.5 py-2 rounded bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 cursor-pointer"
              >
                Return to Test
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowConfirmEnd(false);
                  onExitToDashboard();
                }}
                className="px-3.5 py-2 rounded bg-slate-600 hover:bg-slate-700 text-white cursor-pointer"
              >
                Exit to Dashboard
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowConfirmEnd(false);
                  onEndExam();
                }}
                className="px-4 py-2 rounded bg-[#76B82A] hover:bg-[#65A121] text-white cursor-pointer"
              >
                Submit & Grade
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Free User 10-Question Limit & ₹349 Paywall Modal */}
      {showPaywall349Modal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs"
          role="dialog"
          aria-label="Free Question Limit Paywall"
          data-testid="paywall-349-modal"
        >
          <div className="w-full max-w-md p-6 sm:p-7 rounded-2xl shadow-2xl border bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-[#76B82A]/15 text-[#5E9C1E] dark:text-[#76B82A] flex items-center justify-center mx-auto">
              <Lock className="w-7 h-7" />
            </div>
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 mb-2">
                10 Free Questions Completed
              </span>
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white leading-snug">
                Buy pass for just ₹349 to unlock unlimited questions
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                Get instant access to all CMA Part 1 & Part 2 Prometric CBT questions, full Time Value Tables, and step-by-step AI explanations.
              </p>
            </div>
            <div className="pt-2 flex flex-col gap-2.5">
              <button
                type="button"
                data-testid="buy-pass-349-btn"
                onClick={() => {
                  setShowPaywall349Modal(false);
                  if (onOpenPaywall349) {
                    onOpenPaywall349();
                  } else {
                    onOpenUpgradeModal();
                  }
                }}
                className="w-full py-3.5 px-4 rounded-xl font-bold text-sm bg-[#76B82A] hover:bg-[#65A121] text-white shadow-md flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                <span>Buy Pass for ₹349</span>
              </button>
              <button
                type="button"
                data-testid="return-dashboard-349-btn"
                onClick={() => {
                  setShowPaywall349Modal(false);
                  onExitToDashboard();
                }}
                className="w-full py-2.5 px-4 rounded-xl font-semibold text-xs bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
              >
                Return to Dashboard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
