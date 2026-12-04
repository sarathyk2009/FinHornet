import React, { useState } from 'react';
import { X, Table2, Check, Copy } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  isDark?: boolean;
}

type TVMTab = 'pv' | 'fv' | 'pva' | 'fva';

const RATES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 16, 18, 20];
const PERIODS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 25, 30];

function computeFactor(tab: TVMTab, n: number, ratePercent: number): string {
  const r = ratePercent / 100;
  let val = 1;
  switch (tab) {
    case 'pv':
      val = 1 / Math.pow(1 + r, n);
      break;
    case 'fv':
      val = Math.pow(1 + r, n);
      break;
    case 'pva':
      val = (1 - Math.pow(1 + r, -n)) / r;
      break;
    case 'fva':
      val = (Math.pow(1 + r, n) - 1) / r;
      break;
  }
  return val.toFixed(4);
}

const TAB_META: Record<
  TVMTab,
  { label: string; shortLabel: string; title: string; formula: string }
> = {
  pv: {
    label: 'Present Value of $1',
    shortLabel: 'PV of $1',
    title: 'Table 1: Present Value Interest Factor of $1 (PVIF)',
    formula: 'PVIF = 1 / (1 + i)ⁿ',
  },
  fv: {
    label: 'Future Value of $1',
    shortLabel: 'FV of $1',
    title: 'Table 2: Future Value Interest Factor of $1 (FVIF)',
    formula: 'FVIF = (1 + i)ⁿ',
  },
  pva: {
    label: 'PV of Ordinary Annuity',
    shortLabel: 'PV Ordinary Annuity',
    title: 'Table 3: Present Value Interest Factor of an Ordinary Annuity of $1 (PVIFA)',
    formula: 'PVIFA = [1 − (1 + i)⁻ⁿ] / i',
  },
  fva: {
    label: 'FV of Ordinary Annuity',
    shortLabel: 'FV Ordinary Annuity',
    title: 'Table 4: Future Value Interest Factor of an Ordinary Annuity of $1 (FVIFA)',
    formula: 'FVIFA = [(1 + i)ⁿ − 1] / i',
  },
};

export const TimeValueTablesModal: React.FC<Props> = ({ isOpen, onClose, isDark }) => {
  const [activeTab, setActiveTab] = useState<TVMTab>('pv');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!isOpen) return null;

  const meta = TAB_META[activeTab];

  const handleCopyFactor = (value: string, cellKey: string) => {
    try {
      navigator.clipboard?.writeText(value);
    } catch {
      // ignore clipboard errors in restricted contexts
    }
    setCopiedKey(cellKey);
    setTimeout(() => setCopiedKey(null), 1200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-label="Time Value of Money Tables"
    >
      <div
        className={`w-full max-w-5xl max-h-[88vh] rounded-lg shadow-2xl border flex flex-col overflow-hidden ${
          isDark
            ? 'bg-slate-900 border-slate-700 text-slate-100'
            : 'bg-white border-slate-300 text-slate-900'
        }`}
      >
        {/* Prometric Exhibit Header Bar */}
        <div className="px-4 py-2.5 bg-[#3A3F42] text-white flex items-center justify-between border-b-2 border-[#76B82A]">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
            <Table2 className="w-4 h-4 text-[#76B82A]" />
            <span>Time Value of Money Tables (CMA Exam Reference Exhibit)</span>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Time Value Tables"
            className="p-1 rounded hover:bg-white/15 text-slate-200 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Table Selector Tabs */}
        <div
          className={`px-4 pt-3 pb-2 border-b flex flex-wrap gap-2 ${
            isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-100 border-slate-200'
          }`}
        >
          {(Object.keys(TAB_META) as TVMTab[]).map((tabKey) => {
            const isActive = activeTab === tabKey;
            return (
              <button
                key={tabKey}
                type="button"
                onClick={() => setActiveTab(tabKey)}
                className={`px-3 py-1.5 rounded text-xs font-bold border transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#76B82A] text-white border-[#5D961E] shadow-xs'
                    : isDark
                    ? 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                {TAB_META[tabKey].label}
              </button>
            );
          })}
        </div>

        {/* Formula & Hint Strip */}
        <div
          className={`px-4 py-2 border-b flex flex-wrap items-center justify-between gap-2 text-xs ${
            isDark ? 'bg-slate-900 border-slate-800 text-slate-300' : 'bg-[#F3F5F8] border-slate-200 text-slate-700'
          }`}
        >
          <span className="font-bold">{meta.title}</span>
          <div className="flex items-center gap-3">
            <span className="font-mono px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-[11px]">
              {meta.formula}
            </span>
            <span className="text-[11px] text-slate-500 hidden sm:inline">
              Click any cell to copy factor
            </span>
          </div>
        </div>

        {/* Scrollable TVM Matrix */}
        <div className="flex-1 overflow-auto p-3 sm:p-4">
          <table className="w-full text-[11px] font-mono border-collapse">
            <thead>
              <tr className={isDark ? 'bg-slate-800 text-slate-100' : 'bg-[#3A3F42] text-white'}>
                <th className="sticky left-0 z-10 px-2.5 py-2 text-center border border-slate-400/40 bg-[#3A3F42] text-white">
                  n \ i
                </th>
                {RATES.map((rate) => (
                  <th
                    key={rate}
                    className="px-2 py-2 text-right border border-slate-400/30 whitespace-nowrap"
                  >
                    {rate}%
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PERIODS.map((n, rowIdx) => (
                <tr
                  key={n}
                  className={
                    rowIdx % 2 === 0
                      ? isDark
                        ? 'bg-slate-900'
                        : 'bg-white'
                      : isDark
                      ? 'bg-slate-800/50'
                      : 'bg-slate-50'
                  }
                >
                  <td
                    className={`sticky left-0 z-10 px-2.5 py-1.5 text-center font-bold border ${
                      isDark
                        ? 'bg-slate-800 border-slate-700 text-slate-200'
                        : 'bg-slate-100 border-slate-300 text-slate-800'
                    }`}
                  >
                    {n}
                  </td>
                  {RATES.map((rate) => {
                    const factor = computeFactor(activeTab, n, rate);
                    const cellKey = `${activeTab}-${n}-${rate}`;
                    const isCopied = copiedKey === cellKey;
                    return (
                      <td
                        key={rate}
                        onClick={() => handleCopyFactor(factor, cellKey)}
                        title={`n=${n}, i=${rate}%: ${factor} (click to copy)`}
                        className={`px-2 py-1.5 text-right border cursor-pointer transition-colors ${
                          isCopied
                            ? 'bg-[#76B82A] text-white font-bold border-[#5D961E]'
                            : isDark
                            ? 'border-slate-700/70 hover:bg-slate-700 text-slate-200'
                            : 'border-slate-200 hover:bg-[#EAF5DC] text-slate-800'
                        }`}
                      >
                        <span className="inline-flex items-center gap-0.5 justify-end">
                          {isCopied && <Check className="w-2.5 h-2.5 shrink-0" />}
                          {factor}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div
          className={`px-4 py-2.5 border-t flex items-center justify-between text-xs ${
            isDark ? 'bg-slate-950 border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <Copy className="w-3.5 h-3.5 text-[#76B82A]" />
            <span>
              {copiedKey
                ? 'Factor copied to clipboard!'
                : 'Factors rounded to 4 decimal places per IMA CMA exam convention.'}
            </span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded bg-[#3A3F42] hover:bg-slate-700 text-white font-semibold cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
