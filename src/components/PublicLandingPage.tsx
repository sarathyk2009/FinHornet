import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  Play,
  Award,
  ArrowRight,
  Zap,
  Clock,
  CheckCircle2,
  PhoneCall,
  FileSpreadsheet,
  Target,
  ShieldCheck,
} from 'lucide-react';
import { PricingConfig, UserDiscount } from '../types';
import { FinHornetLogo } from './FinHornetLogo';
import {
  RevealOnScroll,
  useAnimatedCounter,
  useElementInView,
  prefersReducedMotion,
} from './DashboardAnimations';
import {
  HERO_MORPH_INTERVAL_MS,
  HERO_MORPH_PHRASES,
  getNextMorphIndex,
  getWordMorphPhase,
} from '../utils/typewriter';

interface Props {
  isDark: boolean;
  pricingConfig: PricingConfig;
  customDiscount?: UserDiscount | null;
  onTryFreeQuestions: () => void;
  onEnrollNow: () => void;
  onGoToBlogs: () => void;
  onGoToAbout: () => void;
  onOpenTalkToUs: () => void;
}

export const PublicLandingPage: React.FC<Props> = ({
  onTryFreeQuestions,
  onEnrollNow,
  onGoToBlogs,
  onGoToAbout,
  onOpenTalkToUs,
}) => {
  // Smooth vertical slide-and-fade word-morph state (cycles every 2.8s)
  const [morphState, setMorphState] = useState<{
    activeIndex: number;
    prevIndex: number | null;
  }>({
    activeIndex: 0,
    prevIndex: null,
  });

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const timer = window.setInterval(() => {
      setMorphState((prev) => ({
        prevIndex: prev.activeIndex,
        activeIndex: getNextMorphIndex(prev.activeIndex, HERO_MORPH_PHRASES.length),
      }));
    }, HERO_MORPH_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, []);

  // Scroll-triggered platform stats counters
  const [statsRef, statsInView] = useElementInView<HTMLDivElement>(0.1);
  const animatedScaledMax = useAnimatedCounter(500, statsInView, 1000);
  const animatedPaceSeconds = useAnimatedCounter(108, statsInView, 900);
  const animatedFreeSamples = useAnimatedCounter(10, statsInView, 800);

  const features = [
    {
      title: 'Prometric CBT Simulator',
      description:
        'Experience the authentic Prometric test environment: 100-MCQ timed exam mode, standard 108s question countdown, scratchpad, flag review, and strike-through options.',
      image:
        'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=600&q=80',
      alt: 'Focused test taker sitting for Prometric examination',
      icon: Clock,
      iconColor: 'text-cyan-400',
    },
    {
      title: 'Cost & Variance Drills',
      description:
        'Targeted drills across Absorption vs. Variable costing, 4-variance overhead decompositions, joint-product allocations, and breakeven equations.',
      image:
        'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=600&q=80',
      alt: 'Cost and financial analysis spreadsheets with variance charts',
      icon: FileSpreadsheet,
      iconColor: 'text-emerald-400',
    },
    {
      title: 'AI Step-by-Step Solutions',
      description:
        'Never get stuck on cryptic answer keys. Every question features full mathematical derivations, variable reconciliations, and distractor rationales powered by FinHornet Gemini AI.',
      image:
        'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80',
      alt: 'Interactive AI learning tutor explaining financial equations step-by-step',
      icon: Sparkles,
      iconColor: 'text-amber-400',
    },
    {
      title: '0–500 Scaled Score Gauge',
      description:
        'Track your trajectory against the 360-mark CMA passing benchmark. Monitor pace efficiency, domain mastery, and historical simulation performance.',
      image:
        'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80',
      alt: 'Analytics dashboard showing scaled score trajectory and domain mastery',
      icon: Award,
      iconColor: 'text-amber-400',
    },
  ];

  const syllabusDomains = [
    {
      title: 'Domain A: External Financial Reporting',
      weight: '15%',
      badgeColor: 'text-cyan-600 dark:text-cyan-400',
      summary: 'Balance sheet valuation, revenue recognition, IFRS vs US GAAP reconciliations.',
    },
    {
      title: 'Domain B: Planning, Budgeting & Forecasting',
      weight: '20%',
      badgeColor: 'text-amber-600 dark:text-amber-400',
      summary: 'Master budgeting, flexible budgeting, cash budgets, and pro-forma statements.',
    },
    {
      title: 'Domain C: Cost Management',
      weight: '20%',
      badgeColor: 'text-emerald-600 dark:text-emerald-400',
      summary: 'Cost allocation, standard costing, 4-way overhead variance trees, ABC costing.',
    },
    {
      title: 'Domain D: Performance Management',
      weight: '20%',
      badgeColor: 'text-amber-600 dark:text-amber-400',
      summary: 'ROI, Residual Income (RI), transfer pricing, and responsibility center metrics.',
    },
    {
      title: 'Domain E: Internal Controls',
      weight: '15%',
      badgeColor: 'text-cyan-600 dark:text-cyan-400',
      summary: 'COSO 2013 framework, segregation of duties, internal auditing, and fraud risk.',
    },
    {
      title: 'Domain F: Technology & Analytics',
      weight: '10%',
      badgeColor: 'text-emerald-600 dark:text-emerald-400',
      summary: 'Data governance, business intelligence, ERP systems, and robotic automation.',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-12 sm:space-y-16 w-full box-border">
      {/* =========================================================================
          HERO SECTION: Strict 2-Column Desktop Split & Vertical Word-Morph Headline
         ========================================================================= */}
      <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white/95 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200 dark:border-slate-800/80 shadow-sm dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] p-6 sm:p-10 lg:p-12 transition-all w-full max-w-full box-border">
        {/* Subtle Background Glow */}
        <div
          aria-hidden="true"
          className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-amber-500/12 dark:bg-amber-500/8 rounded-full blur-3xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 -mb-12 -ml-12 w-80 h-80 bg-blue-500/10 dark:bg-cyan-500/8 rounded-full blur-3xl pointer-events-none"
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column (lg:col-span-7): Staggered Pills, Vertical Word-Morph Headline, CTAs */}
          <div className="lg:col-span-7 min-w-0 space-y-6 text-left">
            {/* Top Syllabus Pill Badges - sequentially staggered */}
            <div className="flex flex-wrap items-center gap-2">
              <span
                style={{ animationDelay: '0ms' }}
                className="animate-fade-up px-3 py-1 rounded-full text-xs font-bold bg-amber-400 text-slate-950 flex items-center gap-1.5 shadow-2xs"
              >
                <Sparkles className="w-3.5 h-3.5 text-slate-950" />
                <span>FinHornet CMA Prep Engine</span>
              </span>
              <span
                style={{ animationDelay: '60ms' }}
                className="animate-fade-up px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300 border border-blue-200/70 dark:border-blue-800/60"
              >
                US CMA Part 1 Practice
              </span>
              <span
                style={{ animationDelay: '120ms' }}
                className="animate-fade-up px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60 flex items-center gap-1"
              >
                <Zap className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Prometric CBT Simulation</span>
              </span>
            </div>

            {/* 2-Line Hero Headline: Static Line 1 + Fixed-Height Vertical Word-Morph Line 2 */}
            <h1
              data-testid="hero-morph-heading"
              style={{ animationDelay: '80ms' }}
              className="animate-fade-up tracking-tight space-y-1"
            >
              <span className="block text-3xl sm:text-4xl lg:text-[42px] xl:text-5xl font-extrabold text-slate-900 dark:text-slate-50 leading-[1.15]">
                Master US CMA Part 1
              </span>
              <span
                data-testid="hero-morph-slot"
                className="relative block h-[1.3em] overflow-hidden text-[22px] sm:text-3xl lg:text-[34px] xl:text-[40px] font-extrabold leading-[1.3]"
              >
                {HERO_MORPH_PHRASES.map((phrase, idx) => {
                  const phase = getWordMorphPhase(
                    idx,
                    morphState.activeIndex,
                    morphState.prevIndex
                  );
                  const motionClass =
                    phase === 'active'
                      ? 'translate-y-0 opacity-100 transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]'
                      : phase === 'exiting'
                      ? '-translate-y-full opacity-0 transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] pointer-events-none'
                      : 'translate-y-full opacity-0 transition-none pointer-events-none';

                  return (
                    <span
                      key={phrase}
                      data-testid={phase === 'active' ? 'hero-morph-active-phrase' : undefined}
                      aria-hidden={phase !== 'active'}
                      className={`absolute inset-0 flex items-center whitespace-nowrap will-change-transform bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 bg-clip-text text-transparent ${motionClass}`}
                    >
                      {phrase}
                    </span>
                  );
                })}
              </span>
            </h1>

            {/* Subtitle / Value Propositions */}
            <p
              style={{ animationDelay: '140ms' }}
              className="animate-fade-up text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl"
            >
              The premier AI-driven exam simulator and practice engine built for CMA candidates. Master standard costing variance trees, inventory reconciliations, and internal control frameworks with authentic Prometric CBT timed conditions and instant step-by-step mathematical breakdowns.
            </p>

            {/* Primary Call to Action Buttons with Shimmer Sweep & Slide Arrow */}
            <div
              style={{ animationDelay: '200ms' }}
              className="animate-fade-up flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1"
            >
              <button
                type="button"
                onClick={onTryFreeQuestions}
                className="group relative overflow-hidden px-6 py-3.5 rounded-2xl font-bold text-sm bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500 hover:from-amber-400 hover:to-orange-500 text-slate-950 shadow-md shadow-amber-500/20 flex items-center justify-center gap-2 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-amber-500/30 cursor-pointer shrink-0"
              >
                {/* Periodic diagonal shimmer sweep */}
                <span
                  aria-hidden="true"
                  className="animate-shimmer-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                />
                <Play className="w-4 h-4 fill-slate-950 relative z-10" />
                <span className="relative z-10">Try Free Sample Questions</span>
              </button>

              <button
                type="button"
                onClick={onEnrollNow}
                className="group px-6 py-3.5 rounded-2xl font-bold text-sm bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/25 cursor-pointer shrink-0"
              >
                <span>Explore Passes</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
              </button>
            </div>

            {/* Instant Guarantee Callout */}
            <div
              style={{ animationDelay: '260ms' }}
              className="animate-fade-up pt-1 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500 dark:text-slate-400"
            >
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>No credit card required for 10 free questions</span>
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Instant 0–500 scaled score converter</span>
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Detailed step-by-step formula derivations</span>
              </span>
            </div>
          </div>

          {/* Right Column (lg:col-span-5): Hero Image Card Strictly Side-by-Side on Desktop */}
          <div
            data-testid="hero-visual-card"
            style={{ animationDelay: '120ms' }}
            className="animate-fade-up lg:col-span-5 min-w-0 relative w-full"
          >
            {/* Soft Ambient Amber/Blue Glow Behind Hero Card */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-3 rounded-3xl bg-gradient-to-tr from-amber-500/25 via-amber-400/5 to-blue-500/25 blur-2xl opacity-80"
            />

            <div className="relative mx-auto max-w-md lg:max-w-none rounded-2xl overflow-hidden border border-slate-200/90 dark:border-slate-700/80 shadow-xl group transition-transform duration-500 hover:scale-[1.02]">
              <img
                src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=80"
                alt="Finance professionals and students collaborating on CMA examination prep"
                loading="lazy"
                className="w-full h-72 sm:h-84 lg:h-96 object-cover object-center transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent pointer-events-none" />

              {/* Floating Overlay Badge: 🎯 80%+ Target Passing Rate */}
              <div className="animate-float absolute top-4 right-4 z-10 px-3.5 py-1.5 rounded-xl bg-slate-900/90 dark:bg-slate-950/90 backdrop-blur-md border border-amber-500/40 text-amber-400 font-bold text-xs shadow-lg flex items-center gap-2">
                <span>🎯</span>
                <span className="tracking-wide">80%+ Target Passing Rate</span>
              </div>

              {/* Bottom Floating Status Bar */}
              <div className="animate-float-delayed absolute bottom-4 left-4 right-4 z-10 p-3 rounded-xl bg-slate-900/85 backdrop-blur-md border border-slate-700/60 text-slate-200 text-xs flex items-center justify-between shadow-lg">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span className="font-semibold text-slate-100">Prometric CBT Engine</span>
                </div>
                <span className="text-amber-400 font-bold font-mono tabular-nums">
                  108s / MCQ Pace
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          ANIMATED PLATFORM STATS STRIP (Scroll-Triggered Count-Up)
         ========================================================================= */}
      <RevealOnScroll delayMs={0}>
        <section
          ref={statsRef}
          aria-label="Platform Benchmarks"
          className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5"
        >
          <div className="p-5 sm:p-6 rounded-3xl bg-white/95 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200 dark:border-slate-800/80 shadow-sm hover:border-amber-500/40 transition-all duration-300 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
              <Target className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <div
                data-testid="landing-stat-scaled"
                className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-50 font-mono tabular-nums"
              >
                {animatedScaledMax}
              </div>
              <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                Scaled Score Target
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                0–500 ICMA scale • 360 pass mark
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6 rounded-3xl bg-white/95 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200 dark:border-slate-800/80 shadow-sm hover:border-cyan-500/40 transition-all duration-300 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5 text-cyan-500" />
            </div>
            <div>
              <div
                data-testid="landing-stat-pace"
                className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-50 font-mono tabular-nums"
              >
                {animatedPaceSeconds}s
              </div>
              <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                Per MCQ Pace
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Authentic 4-hour Prometric timing
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6 rounded-3xl bg-white/95 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200 dark:border-slate-800/80 shadow-sm hover:border-emerald-500/40 transition-all duration-300 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-emerald-500" />
            </div>
            <div>
              <div
                data-testid="landing-stat-free"
                className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-50 font-mono tabular-nums"
              >
                {animatedFreeSamples}
              </div>
              <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                Free Sample Questions
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Instant CBT simulator trial access
              </div>
            </div>
          </div>
        </section>
      </RevealOnScroll>

      {/* =========================================================================
          CORE FEATURES OVERVIEW: 4 Scroll-Revealed Frosted Glass Feature Cards
         ========================================================================= */}
      <section className="space-y-6">
        <RevealOnScroll delayMs={0}>
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <h2 className="text-xs sm:text-sm font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
              Engineered For CMA Certification
            </h2>
            <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              Everything You Need to Clear Part 1 on Your First Attempt
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Designed to bridge the gap between textbook theory and authentic Prometric computer-based testing.
            </p>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <RevealOnScroll key={feat.title} delayMs={idx * 90} className="h-full">
                <div className="h-full p-5 sm:p-6 rounded-3xl bg-white/95 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200 dark:border-slate-800/80 shadow-sm hover:border-amber-500/40 dark:hover:border-amber-500/40 hover:-translate-y-1 hover:shadow-lg hover:shadow-amber-500/10 transition-all duration-300 flex flex-col justify-between">
                  <div>
                    <div className="relative overflow-hidden rounded-xl mb-4 group">
                      <img
                        src={feat.image}
                        alt={feat.alt}
                        loading="lazy"
                        className="h-44 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div
                        className={`absolute top-2.5 left-2.5 p-2 rounded-lg bg-slate-900/85 backdrop-blur-md ${feat.iconColor}`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>
                    <h4 className="font-bold text-base text-slate-900 dark:text-slate-100">
                      {feat.title}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-2">
                      {feat.description}
                    </p>
                  </div>
                </div>
              </RevealOnScroll>
            );
          })}
        </div>
      </section>

      {/* =========================================================================
          SYLLABUS ALIGNMENT & METHODOLOGY SECTION
         ========================================================================= */}
      <RevealOnScroll delayMs={60}>
        <section className="p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-white/95 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200 dark:border-slate-800/80 shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b pb-5 border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Methodology &amp; Standards
              </h2>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                Mapped to US CMA Part 1 Content Specification Outlines
              </h3>
            </div>
            <button
              type="button"
              onClick={onGoToBlogs}
              className="group text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1.5 cursor-pointer"
            >
              <span>Explore Free Study Guides</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* 6 Domains Grid with Staggered Reveals */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {syllabusDomains.map((dom, idx) => (
              <RevealOnScroll key={dom.title} delayMs={idx * 65} className="h-full">
                <div className="h-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 hover:border-amber-500/40 transition-colors space-y-1.5">
                  <div className="flex justify-between items-center font-bold text-xs gap-2">
                    <span className="text-slate-900 dark:text-slate-100">{dom.title}</span>
                    <span className={`${dom.badgeColor} font-mono tabular-nums shrink-0`}>
                      {dom.weight}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    {dom.summary}
                  </p>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </section>
      </RevealOnScroll>

      {/* =========================================================================
          CALL TO ACTION BANNER
         ========================================================================= */}
      <RevealOnScroll delayMs={60}>
        <section className="rounded-3xl border shadow-sm p-6 sm:p-10 text-center space-y-5 bg-gradient-to-br from-amber-500/12 via-orange-500/5 to-blue-500/10 border-amber-500/30 backdrop-blur-md">
          <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-50 tracking-tight">
            Ready to Clear US CMA Part 1 on Your First Try?
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
            Take 10 sample exam questions in full Prometric CBT format. No credit card or sign-in required to start.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={onTryFreeQuestions}
              className="group relative overflow-hidden px-6 py-3 rounded-2xl font-bold text-xs sm:text-sm bg-amber-400 hover:bg-amber-500 text-slate-950 shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-amber-500/25 cursor-pointer"
            >
              <span>Start 10 Free Questions Now</span>
            </button>
            <button
              type="button"
              onClick={onOpenTalkToUs}
              className="px-6 py-3 rounded-2xl font-bold text-xs sm:text-sm bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 transition-colors cursor-pointer flex items-center gap-2"
            >
              <PhoneCall className="w-3.5 h-3.5 text-amber-500" />
              <span>Talk to us</span>
            </button>
          </div>
        </section>
      </RevealOnScroll>

      {/* =========================================================================
          QUIET SCROLL-REVEALED FOOTER
         ========================================================================= */}
      <RevealOnScroll delayMs={60}>
        <footer
          id="landing-footer"
          className="pt-8 border-t border-slate-200 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400"
        >
          <div className="flex items-center gap-3">
            <FinHornetLogo size="sm" showSubtitle={false} />
            <span className="hidden sm:inline text-slate-600 dark:text-slate-500">•</span>
            <span>US CMA Part 1 Prometric CBT Simulator</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 font-semibold">
            <button
              type="button"
              onClick={onGoToBlogs}
              className="hover:text-amber-500 transition-colors cursor-pointer"
            >
              Study Guides
            </button>
            <button
              type="button"
              onClick={onGoToAbout}
              className="hover:text-amber-500 transition-colors cursor-pointer"
            >
              About FinHornet
            </button>
            <button
              type="button"
              onClick={onOpenTalkToUs}
              className="hover:text-amber-500 transition-colors cursor-pointer"
            >
              Academic Support
            </button>
            <button
              type="button"
              onClick={onEnrollNow}
              className="text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
            >
              Candidate Sign In
            </button>
          </div>
        </footer>
      </RevealOnScroll>
    </div>
  );
};
