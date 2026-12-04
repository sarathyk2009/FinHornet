import React from 'react';
import {
  Award,
  Clock,
  Target,
  BarChart3,
  Play,
  Sparkles,
  BookOpen,
  ArrowUpRight,
  Flame,
  Layers,
  Zap,
  ArrowRight,
  LogIn,
  UserCheck,
  Database,
} from 'lucide-react';
import { ExamAttemptSummary, DomainStats, UserAccount, CMAPart } from '../types';
import { calculateSpeedEfficiency } from '../utils/scoring';
import {
  RevealOnScroll,
  useElementInView,
  useAnimatedCounter,
} from './DashboardAnimations';

interface Props {
  user: UserAccount;
  attempts: ExamAttemptSummary[];
  domainStats: DomainStats[];
  isDark: boolean;
  onStartExam: (part: CMAPart | 'both', mode: 'prometric-timed' | 'practice-immediate') => void;
  onStartCaseStudy: () => void;
  onReviewAttempt: (attempt: ExamAttemptSummary) => void;
  onOpenUpgradeModal: () => void;
  onOpenProfileModal: () => void;
  onOpenAuth: () => void;
  caseCount?: number;
  questionCount?: number;
  firestoreSynced?: boolean;
}

export const PerformanceDashboard: React.FC<Props> = ({
  user,
  attempts,
  domainStats,
  onStartExam,
  onStartCaseStudy,
  onReviewAttempt,
  onOpenProfileModal,
  onOpenAuth,
  caseCount = 2,
  questionCount,
}) => {
  // Aggregate metrics
  const totalAttempts = attempts.length;
  const passedAttempts = attempts.filter((a) => a.passed).length;
  const passRate = totalAttempts > 0 ? Math.round((passedAttempts / totalAttempts) * 100) : 0;

  const avgScaledScore =
    totalAttempts > 0
      ? Math.round(attempts.reduce((acc, a) => acc + a.scaledScore, 0) / totalAttempts)
      : 340;

  const totalTimeSpent = attempts.reduce((acc, a) => acc + a.timeSpentSeconds, 0);
  const totalQuestionsDone = attempts.reduce((acc, a) => acc + a.total, 0);
  const speedEfficiency = calculateSpeedEfficiency(totalTimeSpent, totalQuestionsDone);

  // Scaled score gauge calculations (0 to 500, passing mark is 360)
  const gaugePercent = Math.min(100, Math.max(0, (avgScaledScore / 500) * 100));
  const isPassingReady = avgScaledScore >= 360;

  // Viewport-triggered counters & progress bars
  const [metricsRef, metricsInView] = useElementInView<HTMLDivElement>(0.08);
  const [domainsRef, domainsInView] = useElementInView<HTMLDivElement>(0.08);

  const animatedScaledScore = useAnimatedCounter(avgScaledScore, metricsInView, 1000);
  const animatedPassRate = useAnimatedCounter(passRate, metricsInView, 900);
  const animatedTotalQuestions = useAnimatedCounter(totalQuestionsDone, metricsInView, 900);

  const freeUsed = Math.min(user.maxFreeQuestions || 10, user.freeQuestionsUsed);
  const freeMax = user.maxFreeQuestions || 10;
  const freeProgressPct = Math.min(100, (freeUsed / freeMax) * 100);

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      {/* =========================================================================
          HERO BANNER: Obsidian Frosted Glass & Electric Gold Highlights
         ========================================================================= */}
      <RevealOnScroll delayMs={0}>
        <section className="relative overflow-hidden rounded-3xl bg-white/90 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200 dark:border-slate-800/80 shadow-sm dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)] p-5 sm:p-7 lg:p-8 transition-all duration-300 w-full max-w-full box-border">
          {/* Subtle Hero Ambient Accents */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-amber-500/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-emerald-500/8 blur-3xl"
          />

          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-3.5 max-w-2xl min-w-0 flex-1">
              {/* Compact Status Row */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 shrink-0">
                  US CMA Part 1 • ICMA CSO 2026/2027
                </span>

                {user.isGuest ? (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/25 flex items-center gap-1.5 shrink-0">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span className="tabular-nums">
                      Guest Mode ({freeUsed}/{freeMax} Free Questions)
                    </span>
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 flex items-center gap-1.5 shrink-0">
                    <UserCheck className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Candidate ID: {user.candidateId}</span>
                  </span>
                )}

                {questionCount !== undefined && (
                  <span className="px-3 py-1 rounded-full text-xs font-mono font-semibold tabular-nums bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/25 flex items-center gap-1.5 shrink-0">
                    <Database className="w-3.5 h-3.5 text-cyan-500" />
                    <span>{questionCount} Live Questions</span>
                  </span>
                )}

                <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full shrink-0 tabular-nums">
                  <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  <span>{user.streakDays}-Day Streak</span>
                </span>
              </div>

              {/* Title & Description */}
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl lg:text-[28px] font-extrabold text-slate-900 dark:text-slate-50 tracking-tight leading-snug break-words">
                  {user.isGuest ? 'Welcome to FinHornet' : `Welcome back, ${user.name}`}
                </h1>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed break-words">
                  {user.isGuest
                    ? 'Take up to 10 free exam questions without signing in. Complete them to unlock an exclusive 50% discount!'
                    : `Active Focus: Financial Planning, Performance & Analytics. Target Testing Window: ${user.targetExamWindow}.`}
                </p>
              </div>

              {/* Free Trial Progress Bar (if not premium) */}
              {!user.isPremium && !user.hasActivePass && (
                <div className="pt-1 max-w-md">
                  <div className="flex justify-between text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1.5 tabular-nums">
                    <span>Free Trial Progress</span>
                    <span className="text-amber-600 dark:text-amber-400">
                      {freeUsed} of {freeMax} Questions Explored
                    </span>
                  </div>
                  <div className="w-full bg-slate-200/80 dark:bg-slate-800/90 rounded-full h-2 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 via-amber-400 to-emerald-400 rounded-full transition-all duration-700 ease-out"
                      style={{ width: `${freeProgressPct}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Quick Action Buttons */}
            <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 w-full sm:w-auto shrink-0">
              <button
                type="button"
                onClick={() => onStartExam('part1', 'prometric-timed')}
                className="px-5 py-3 rounded-2xl font-bold text-xs sm:text-sm bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                <span>Simulate Part 1 CBT Exam</span>
              </button>

              <button
                type="button"
                onClick={onStartCaseStudy}
                className="px-5 py-3 rounded-2xl font-bold text-xs sm:text-sm bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Layers className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Explore Case Scenarios ({caseCount})</span>
              </button>

              {user.isGuest ? (
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="px-5 py-2.5 rounded-2xl font-bold text-xs bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700/80 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5 text-amber-500" />
                  <span>Sign In / Create Account</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenProfileModal}
                  className="px-5 py-2.5 rounded-2xl font-bold text-xs bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/80 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Edit Candidate Profile</span>
                </button>
              )}
            </div>
          </div>
        </section>
      </RevealOnScroll>

      {/* =========================================================================
          KEY PERFORMANCE METRICS: 4 Glassmorphic Metric Cards with Animated Counters
         ========================================================================= */}
      <div
        ref={metricsRef}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 w-full max-w-full box-border"
      >
        {/* 1. CMA Readiness Gauge */}
        <RevealOnScroll delayMs={0} className="h-full">
          <div className="h-full p-5 sm:p-6 rounded-3xl bg-white/90 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200 dark:border-slate-800/80 shadow-sm hover:border-amber-500/50 dark:hover:border-amber-500/50 hover:-translate-y-1 hover:shadow-lg hover:shadow-amber-500/10 transition-all duration-300 flex flex-col justify-between space-y-4 w-full max-w-full box-border">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                CMA Readiness Gauge
              </span>
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
                <Award className="w-4 h-4 text-amber-500" />
              </div>
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <span
                  data-testid="metric-readiness-score"
                  className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50 font-mono tabular-nums"
                >
                  {animatedScaledScore}
                </span>
                <span className="text-xs font-semibold text-slate-400">/ 500 Scaled</span>
              </div>
              <div className="mt-3 w-full bg-slate-200/80 dark:bg-slate-800/90 rounded-full h-2.5 overflow-hidden">
                <div
                  data-testid="readiness-gauge-bar"
                  className={`h-full rounded-full transition-all duration-1000 ease-out ${
                    isPassingReady
                      ? 'bg-gradient-to-r from-emerald-500 to-emerald-400'
                      : 'bg-gradient-to-r from-amber-500 to-amber-400'
                  }`}
                  style={{ width: metricsInView ? `${gaugePercent}%` : '0%' }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-slate-400 mt-1.5 font-mono tabular-nums">
                <span>0</span>
                <span className="text-amber-500 font-bold">Pass: 360</span>
                <span>500</span>
              </div>
            </div>
            <p className="text-xs font-medium text-slate-500 break-words">
              {isPassingReady ? (
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                  Above official 360 passing line
                </span>
              ) : (
                <span className="text-amber-600 dark:text-amber-400 font-bold tabular-nums">
                  {360 - avgScaledScore} points to 360 passing
                </span>
              )}
            </p>
          </div>
        </RevealOnScroll>

        {/* 2. Simulation Pass Rate (Emerald Mint #10B981) */}
        <RevealOnScroll delayMs={80} className="h-full">
          <div className="h-full p-5 sm:p-6 rounded-3xl bg-white/90 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200 dark:border-slate-800/80 shadow-sm hover:border-amber-500/50 dark:hover:border-amber-500/50 hover:-translate-y-1 hover:shadow-lg hover:shadow-amber-500/10 transition-all duration-300 flex flex-col justify-between space-y-4 w-full max-w-full box-border">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Simulation Pass Rate
              </span>
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                <Target className="w-4 h-4 text-emerald-500" />
              </div>
            </div>
            <div>
              <div
                data-testid="metric-pass-rate"
                className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50 font-mono tabular-nums"
              >
                {animatedPassRate}%
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 break-words tabular-nums">
                {passedAttempts} of {totalAttempts} mock sessions passed
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-bold">
              <ArrowUpRight className="w-4 h-4 shrink-0" />
              <span>Target: 80%+ consistent accuracy</span>
            </div>
          </div>
        </RevealOnScroll>

        {/* 3. Exam Speed & Pacing (Cyan #06B6D4) */}
        <RevealOnScroll delayMs={160} className="h-full">
          <div className="h-full p-5 sm:p-6 rounded-3xl bg-white/90 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200 dark:border-slate-800/80 shadow-sm hover:border-amber-500/50 dark:hover:border-amber-500/50 hover:-translate-y-1 hover:shadow-lg hover:shadow-amber-500/10 transition-all duration-300 flex flex-col justify-between space-y-4 w-full max-w-full box-border">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Exam Speed & Pacing
              </span>
              <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4 text-cyan-500" />
              </div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50 font-mono tabular-nums">
                {speedEfficiency.formattedAvg}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 break-words">
                Target: 1m 48s (108s) per question
              </p>
            </div>
            <div className="text-xs font-bold text-cyan-600 dark:text-cyan-400">
              Pacing Status: {speedEfficiency.paceStatus}
            </div>
          </div>
        </RevealOnScroll>

        {/* 4. Total Practiced (Electric Gold #F59E0B) */}
        <RevealOnScroll delayMs={240} className="h-full">
          <div className="h-full p-5 sm:p-6 rounded-3xl bg-white/90 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200 dark:border-slate-800/80 shadow-sm hover:border-amber-500/50 dark:hover:border-amber-500/50 hover:-translate-y-1 hover:shadow-lg hover:shadow-amber-500/10 transition-all duration-300 flex flex-col justify-between space-y-4 w-full max-w-full box-border">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Total Practiced
              </span>
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
                <BarChart3 className="w-4 h-4 text-amber-500" />
              </div>
            </div>
            <div>
              <div
                data-testid="metric-total-practiced"
                className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50 font-mono tabular-nums"
              >
                {animatedTotalQuestions}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 break-words tabular-nums">
                {user.isPremium || user.hasActivePass
                  ? 'Unlimited Pro Access'
                  : `${freeUsed}/${freeMax} Free Samples Explored`}
              </p>
            </div>
            <div className="text-xs font-bold text-amber-600 dark:text-amber-400 tabular-nums">
              {user.totalXp} XP Points Accumulated
            </div>
          </div>
        </RevealOnScroll>
      </div>

      {/* =========================================================================
          INTERACTIVE STUDY HUB: 4 Frosted Glass Modules with Staggered Reveals
         ========================================================================= */}
      <div className="space-y-4">
        <RevealOnScroll delayMs={40}>
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight">
              CMA Part 1 Interactive Study Hub
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium hidden sm:inline">
              Choose your preparation method
            </span>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {/* Module 1: Prometric CBT Simulation */}
          <RevealOnScroll delayMs={0} className="h-full">
            <div
              role="button"
              tabIndex={0}
              onClick={() => onStartExam('part1', 'prometric-timed')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onStartExam('part1', 'prometric-timed');
                }
              }}
              className="h-full p-6 rounded-3xl bg-white/90 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200 dark:border-slate-800/80 shadow-sm hover:border-amber-500/50 dark:hover:border-amber-500/50 hover:-translate-y-1 hover:shadow-lg hover:shadow-amber-500/10 transition-all duration-300 cursor-pointer group flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/25 text-amber-600 dark:text-amber-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Play className="w-5 h-5 fill-current" />
                </div>
                <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 group-hover:text-amber-500 dark:group-hover:text-amber-400 transition-colors">
                  Prometric CBT Simulation
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Authentic 100-MCQ timed mock exam with on-screen calculator, strikethrough, question flagging, and Prometric review screens.
                </p>
              </div>
              <div className="flex items-center text-xs font-bold text-amber-600 dark:text-amber-400 gap-1.5 pt-2">
                <span>Start 100-MCQ Simulation</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </RevealOnScroll>

          {/* Module 2: Case Study & Exhibit Scenarios */}
          <RevealOnScroll delayMs={90} className="h-full">
            <div
              role="button"
              tabIndex={0}
              onClick={onStartCaseStudy}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onStartCaseStudy();
                }
              }}
              className="h-full p-6 rounded-3xl bg-white/90 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200 dark:border-slate-800/80 shadow-sm hover:border-amber-500/50 dark:hover:border-amber-500/50 hover:-translate-y-1 hover:shadow-lg hover:shadow-amber-500/10 transition-all duration-300 cursor-pointer group flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 border border-cyan-500/25 text-cyan-600 dark:text-cyan-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Layers className="w-5 h-5" />
                </div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 group-hover:text-amber-500 dark:group-hover:text-amber-400 transition-colors">
                    Case Studies & Exhibits
                  </h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30 uppercase">
                    New
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Multi-product standard variance investigations and ASC 606 revenue cases with tabbed exhibits, cost cards, and linked questions.
                </p>
              </div>
              <div className="flex items-center text-xs font-bold text-cyan-600 dark:text-cyan-400 gap-1.5 pt-2">
                <span>View Case Scenarios</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </RevealOnScroll>

          {/* Module 3: Rapid Practice & Distractor Clinic */}
          <RevealOnScroll delayMs={180} className="h-full">
            <div
              role="button"
              tabIndex={0}
              onClick={() => onStartExam('part1', 'practice-immediate')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onStartExam('part1', 'practice-immediate');
                }
              }}
              className="h-full p-6 rounded-3xl bg-white/90 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200 dark:border-slate-800/80 shadow-sm hover:border-amber-500/50 dark:hover:border-amber-500/50 hover:-translate-y-1 hover:shadow-lg hover:shadow-amber-500/10 transition-all duration-300 cursor-pointer group flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/25 text-amber-600 dark:text-amber-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Zap className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 group-hover:text-amber-500 dark:group-hover:text-amber-400 transition-colors">
                  Practice & Distractor Clinic
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Immediate answers, instant step-by-step math formulas, and comprehensive "Why each option is wrong" distractor breakdowns.
                </p>
              </div>
              <div className="flex items-center text-xs font-bold text-amber-600 dark:text-amber-400 gap-1.5 pt-2">
                <span>Start Instant Practice</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </RevealOnScroll>

          {/* Module 4: CMA Formulas & Ratios */}
          <RevealOnScroll delayMs={270} className="h-full">
            <div
              role="button"
              tabIndex={0}
              onClick={onStartCaseStudy}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onStartCaseStudy();
                }
              }}
              className="h-full p-6 rounded-3xl bg-white/90 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200 dark:border-slate-800/80 shadow-sm hover:border-amber-500/50 dark:hover:border-amber-500/50 hover:-translate-y-1 hover:shadow-lg hover:shadow-amber-500/10 transition-all duration-300 cursor-pointer group flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 group-hover:text-amber-500 dark:group-hover:text-amber-400 transition-colors">
                  CMA Formulas & Ratios
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Official CMA Part 1 standard costing variance trees, inventory costing reconciliations, and financial performance equations.
                </p>
              </div>
              <div className="flex items-center text-xs font-bold text-emerald-600 dark:text-emerald-400 gap-1.5 pt-2">
                <span>Explore Formulas Sheet</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </div>

      {/* =========================================================================
          DOMAIN MASTERY PROGRESS: Glassmorphic Matrix with Animated Bars
         ========================================================================= */}
      <RevealOnScroll delayMs={60}>
        <section
          ref={domainsRef}
          className="p-6 sm:p-8 rounded-3xl bg-white/90 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200 dark:border-slate-800/80 shadow-sm space-y-6"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight">
                US CMA Part 1 Domain Mastery Matrix
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Coverage across official ICMA Content Specification Outlines
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Benchmark:</span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                75%+ Target
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {domainStats.map((d, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl border bg-slate-50/80 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800/80 hover:border-amber-500/40 transition-colors space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-100 leading-snug">
                    {d.domain}
                  </h4>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 ${
                      d.status === 'Mastered'
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                        : d.status === 'Proficient'
                        ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30'
                        : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                    }`}
                  >
                    {d.status}
                  </span>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-mono font-bold tabular-nums mb-1.5 text-slate-600 dark:text-slate-300">
                    <span>Accuracy</span>
                    <span>
                      {d.accuracy}% ({d.totalCorrect}/{d.totalAnswered})
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-800/90 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-1000 ease-out ${
                        d.accuracy >= 75
                          ? 'bg-gradient-to-r from-emerald-500 to-emerald-400'
                          : d.accuracy >= 60
                          ? 'bg-gradient-to-r from-cyan-500 to-cyan-400'
                          : 'bg-gradient-to-r from-amber-500 to-amber-400'
                      }`}
                      style={{
                        width: domainsInView ? `${d.accuracy}%` : '0%',
                        transitionDelay: `${idx * 70}ms`,
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </RevealOnScroll>

      {/* =========================================================================
          RECENT ATTEMPTS & SIMULATION HISTORY: Frosted Glass Data Table
         ========================================================================= */}
      <RevealOnScroll delayMs={80}>
        <section
          id="performance-history"
          className="p-6 sm:p-8 rounded-3xl bg-white/90 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200 dark:border-slate-800/80 shadow-sm space-y-4 scroll-mt-24"
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800/80">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-slate-50 tracking-tight">
                Recent Exam Simulations & Practice History
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Click any attempt to review correct answers and wrong option rationales
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="text-slate-500 dark:text-slate-400 font-bold border-b border-slate-200 dark:border-slate-800/80">
                <tr>
                  <th className="py-3 px-3">Session Title</th>
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3">Raw Score</th>
                  <th className="py-3 px-3">Scaled Score (0-500)</th>
                  <th className="py-3 px-3">Passing Status</th>
                  <th className="py-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/70">
                {attempts.map((att) => (
                  <tr
                    key={att.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-3 font-bold text-slate-900 dark:text-slate-100">
                      {att.title}
                    </td>
                    <td className="py-3.5 px-3 text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      {att.date}
                    </td>
                    <td className="py-3.5 px-3 font-mono font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                      {att.score} / {att.total} ({att.accuracy}%)
                    </td>
                    <td className="py-3.5 px-3 font-mono font-bold tabular-nums text-cyan-600 dark:text-cyan-400">
                      {att.scaledScore} / 500
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                          att.passed
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                            : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30'
                        }`}
                      >
                        {att.passed ? 'PASSED (≥360)' : 'NEEDS WORK'}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => onReviewAttempt(att)}
                        className="px-3 py-1.5 rounded-xl border border-amber-500/30 text-amber-600 dark:text-amber-400 font-bold hover:bg-amber-500/10 transition-colors cursor-pointer"
                      >
                        Review Rationale
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </RevealOnScroll>
    </div>
  );
};
