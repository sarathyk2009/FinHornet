import React, { useState, useRef, useEffect } from 'react';
import { X, Calculator as CalcIcon, GripHorizontal } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  isDark?: boolean;
}

export const PrometricCalculator: React.FC<Props> = ({ isOpen, onClose, isDark }) => {
  const [display, setDisplay] = useState('0');
  const [memory, setMemory] = useState<number>(0);
  const [prevValue, setPrevValue] = useState<number | null>(null);
  const [operation, setOperation] = useState<string | null>(null);
  const [resetNext, setResetNext] = useState(false);
  const [isScientific, setIsScientific] = useState(true);

  // Draggable window position (top-left coordinates in viewport)
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const dragStateRef = useRef<{
    dragging: boolean;
    offsetX: number;
    offsetY: number;
  }>({ dragging: false, offsetX: 0, offsetY: 0 });
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen && position === null && typeof window !== 'undefined') {
      const defaultX = Math.max(16, window.innerWidth - 360);
      const defaultY = Math.max(80, Math.min(window.innerHeight - 460, 140));
      setPosition({ x: defaultX, y: defaultY });
    }
  }, [isOpen, position]);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (!dragStateRef.current.dragging) return;
      const boxWidth = containerRef.current?.offsetWidth || 336;
      const boxHeight = containerRef.current?.offsetHeight || 420;
      const nextX = Math.max(
        8,
        Math.min(window.innerWidth - boxWidth - 8, e.clientX - dragStateRef.current.offsetX)
      );
      const nextY = Math.max(
        8,
        Math.min(window.innerHeight - boxHeight - 8, e.clientY - dragStateRef.current.offsetY)
      );
      setPosition({ x: nextX, y: nextY });
    };

    const handlePointerUp = () => {
      dragStateRef.current.dragging = false;
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, []);

  if (!isOpen) return null;

  const handleHeaderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    const rect = containerRef.current?.getBoundingClientRect();
    const currentX = rect?.left ?? position?.x ?? 100;
    const currentY = rect?.top ?? position?.y ?? 100;
    dragStateRef.current = {
      dragging: true,
      offsetX: e.clientX - currentX,
      offsetY: e.clientY - currentY,
    };
  };

  const formatResult = (num: number): string => {
    if (!Number.isFinite(num)) return 'Error';
    const rounded = Number(num.toFixed(10));
    return String(rounded);
  };

  const handleDigit = (digit: string) => {
    if (display === 'Error') {
      setDisplay(digit === '.' ? '0.' : digit);
      setResetNext(false);
      return;
    }
    if (resetNext) {
      setDisplay(digit === '.' ? '0.' : digit);
      setResetNext(false);
    } else {
      if (display === '0' && digit !== '.') {
        setDisplay(digit);
      } else if (digit === '.' && display.includes('.')) {
        return;
      } else {
        setDisplay(display.length < 16 ? display + digit : display);
      }
    }
  };

  const handleClear = () => {
    setDisplay('0');
    setPrevValue(null);
    setOperation(null);
    setResetNext(false);
  };

  const handleBackspace = () => {
    if (display === 'Error') {
      setDisplay('0');
      return;
    }
    if (display.length <= 1 || (display.length === 2 && display.startsWith('-'))) {
      setDisplay('0');
    } else {
      setDisplay(display.slice(0, -1));
    }
  };

  const compute = (a: number, b: number, op: string): number => {
    switch (op) {
      case '+':
        return a + b;
      case '−':
      case '-':
        return a - b;
      case '×':
      case '*':
        return a * b;
      case '÷':
      case '/':
        return b !== 0 ? a / b : NaN;
      case '^':
        return Math.pow(a, b);
      default:
        return b;
    }
  };

  const handleOp = (op: string) => {
    const current = parseFloat(display);
    if (Number.isNaN(current)) return;
    if (prevValue !== null && operation && !resetNext) {
      const computed = compute(prevValue, current, operation);
      setPrevValue(computed);
      setDisplay(formatResult(computed));
    } else {
      setPrevValue(current);
    }
    setOperation(op);
    setResetNext(true);
  };

  const handleEquals = () => {
    if (prevValue !== null && operation) {
      const current = parseFloat(display);
      const computed = compute(prevValue, current, operation);
      setDisplay(formatResult(computed));
      setPrevValue(null);
      setOperation(null);
      setResetNext(true);
    }
  };

  const handleSqrt = () => {
    const val = parseFloat(display);
    setDisplay(val >= 0 ? formatResult(Math.sqrt(val)) : 'Error');
    setResetNext(true);
  };

  const handleSquare = () => {
    const val = parseFloat(display);
    setDisplay(formatResult(val * val));
    setResetNext(true);
  };

  const handleReciprocal = () => {
    const val = parseFloat(display);
    setDisplay(val !== 0 ? formatResult(1 / val) : 'Error');
    setResetNext(true);
  };

  const handlePercent = () => {
    const val = parseFloat(display);
    setDisplay(formatResult(val / 100));
    setResetNext(true);
  };

  const handleNegate = () => {
    const val = parseFloat(display);
    if (!Number.isNaN(val)) {
      setDisplay(String(-val));
    }
  };

  const handleLog10 = () => {
    const val = parseFloat(display);
    setDisplay(val > 0 ? formatResult(Math.log10(val)) : 'Error');
    setResetNext(true);
  };

  const handleLn = () => {
    const val = parseFloat(display);
    setDisplay(val > 0 ? formatResult(Math.log(val)) : 'Error');
    setResetNext(true);
  };

  const handleExp = () => {
    const val = parseFloat(display);
    setDisplay(formatResult(Math.exp(val)));
    setResetNext(true);
  };

  const handlePi = () => {
    setDisplay(formatResult(Math.PI));
    setResetNext(true);
  };

  // Memory functions
  const handleMemory = (type: 'MC' | 'MR' | 'MS' | 'M+' | 'M-') => {
    const current = parseFloat(display) || 0;
    if (type === 'MC') setMemory(0);
    if (type === 'MR') {
      setDisplay(formatResult(memory));
      setResetNext(true);
    }
    if (type === 'MS') {
      setMemory(current);
      setResetNext(true);
    }
    if (type === 'M+') setMemory(memory + current);
    if (type === 'M-') setMemory(memory - current);
  };

  const posStyle = position
    ? { left: `${position.x}px`, top: `${position.y}px` }
    : { right: '24px', bottom: '64px' };

  return (
    <div
      ref={containerRef}
      className="fixed z-50 w-84 rounded-lg shadow-2xl border select-none"
      style={{
        ...posStyle,
        backgroundColor: isDark ? '#1e293b' : '#f1f5f9',
        borderColor: isDark ? '#334155' : '#94a3b8',
      }}
      role="dialog"
      aria-label="Calculator"
    >
      {/* Draggable Prometric Window Header */}
      <div
        onPointerDown={handleHeaderPointerDown}
        className="flex items-center justify-between px-3 py-2 rounded-t-lg select-none cursor-grab active:cursor-grabbing text-xs font-semibold bg-[#3A3F42] text-white border-b-2 border-[#76B82A]"
      >
        <div className="flex items-center gap-1.5">
          <GripHorizontal className="w-3.5 h-3.5 text-slate-300" />
          <CalcIcon className="w-4 h-4 text-[#76B82A]" />
          <span>Calculator</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsScientific((prev) => !prev)}
            className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-white/15 hover:bg-white/25 text-slate-100 cursor-pointer"
          >
            {isScientific ? 'Basic' : 'Scientific'}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Calculator"
            className="p-1 hover:bg-red-600 rounded text-slate-200 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="p-3">
        {/* LCD Display */}
        <div
          className="mb-2.5 px-3 py-2 rounded border text-right font-mono text-xl font-bold tracking-wider overflow-x-auto shadow-inner"
          style={{
            backgroundColor: isDark ? '#020617' : '#ffffff',
            borderColor: isDark ? '#334155' : '#94a3b8',
            color: isDark ? '#38bdf8' : '#0f172a',
          }}
        >
          <div className="text-[10px] text-slate-500 font-sans uppercase flex justify-between min-h-3.5">
            <span>{memory !== 0 ? `M: ${memory}` : ''}</span>
            <span>{operation ? `${prevValue} ${operation}` : ''}</span>
          </div>
          <span className="select-text">{display}</span>
        </div>

        {/* Memory Row */}
        <div className="grid grid-cols-5 gap-1 mb-1.5 text-xs font-medium">
          {(['MC', 'MR', 'MS', 'M+', 'M-'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => handleMemory(m)}
              className="py-1 rounded border text-center transition-colors hover:brightness-95 active:scale-95 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-600 font-mono text-[11px] cursor-pointer"
            >
              {m}
            </button>
          ))}
        </div>

        {/* Scientific Functions Row (NPV/Compounding helpers: x², xʸ, ln, log, eˣ, π) */}
        {isScientific && (
          <div className="grid grid-cols-6 gap-1 mb-1.5 text-[11px] font-mono font-semibold">
            <button
              type="button"
              onClick={handleSquare}
              className="py-1.5 rounded bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-600 cursor-pointer"
              title="Square (x²)"
            >
              x²
            </button>
            <button
              type="button"
              onClick={() => handleOp('^')}
              className="py-1.5 rounded bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-600 cursor-pointer"
              title="Power (xʸ for (1+r)ⁿ)"
            >
              xʸ
            </button>
            <button
              type="button"
              onClick={handleLn}
              className="py-1.5 rounded bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-600 cursor-pointer"
              title="Natural Log"
            >
              ln
            </button>
            <button
              type="button"
              onClick={handleLog10}
              className="py-1.5 rounded bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-600 cursor-pointer"
              title="Log base 10"
            >
              log
            </button>
            <button
              type="button"
              onClick={handleExp}
              className="py-1.5 rounded bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-600 cursor-pointer"
              title="Exponential eˣ"
            >
              eˣ
            </button>
            <button
              type="button"
              onClick={handlePi}
              className="py-1.5 rounded bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-600 cursor-pointer"
              title="Pi"
            >
              π
            </button>
          </div>
        )}

        {/* Function Keys & Numbers Grid */}
        <div className="grid grid-cols-4 gap-1.5 text-sm font-semibold">
          <button
            type="button"
            onClick={handleClear}
            className="py-2 rounded bg-amber-100 hover:bg-amber-200 dark:bg-amber-950/40 dark:hover:bg-amber-900/50 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700 cursor-pointer"
          >
            C
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            className="py-2 rounded bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600 cursor-pointer"
          >
            ←
          </button>
          <button
            type="button"
            onClick={handleSqrt}
            className="py-2 rounded bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600 cursor-pointer"
          >
            √
          </button>
          <button
            type="button"
            onClick={() => handleOp('÷')}
            className="py-2 rounded bg-[#EAF5DC] hover:bg-[#DCF0C2] dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 text-[#3F6B12] dark:text-emerald-300 border border-[#A5CF6E] dark:border-emerald-700 cursor-pointer"
          >
            ÷
          </button>

          <button
            type="button"
            onClick={() => handleDigit('7')}
            className="py-2 rounded bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-600 cursor-pointer"
          >
            7
          </button>
          <button
            type="button"
            onClick={() => handleDigit('8')}
            className="py-2 rounded bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-600 cursor-pointer"
          >
            8
          </button>
          <button
            type="button"
            onClick={() => handleDigit('9')}
            className="py-2 rounded bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-600 cursor-pointer"
          >
            9
          </button>
          <button
            type="button"
            onClick={() => handleOp('×')}
            className="py-2 rounded bg-[#EAF5DC] hover:bg-[#DCF0C2] dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 text-[#3F6B12] dark:text-emerald-300 border border-[#A5CF6E] dark:border-emerald-700 cursor-pointer"
          >
            ×
          </button>

          <button
            type="button"
            onClick={() => handleDigit('4')}
            className="py-2 rounded bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-600 cursor-pointer"
          >
            4
          </button>
          <button
            type="button"
            onClick={() => handleDigit('5')}
            className="py-2 rounded bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-600 cursor-pointer"
          >
            5
          </button>
          <button
            type="button"
            onClick={() => handleDigit('6')}
            className="py-2 rounded bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-600 cursor-pointer"
          >
            6
          </button>
          <button
            type="button"
            onClick={() => handleOp('−')}
            className="py-2 rounded bg-[#EAF5DC] hover:bg-[#DCF0C2] dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 text-[#3F6B12] dark:text-emerald-300 border border-[#A5CF6E] dark:border-emerald-700 cursor-pointer"
          >
            −
          </button>

          <button
            type="button"
            onClick={() => handleDigit('1')}
            className="py-2 rounded bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-600 cursor-pointer"
          >
            1
          </button>
          <button
            type="button"
            onClick={() => handleDigit('2')}
            className="py-2 rounded bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-600 cursor-pointer"
          >
            2
          </button>
          <button
            type="button"
            onClick={() => handleDigit('3')}
            className="py-2 rounded bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-600 cursor-pointer"
          >
            3
          </button>
          <button
            type="button"
            onClick={() => handleOp('+')}
            className="py-2 rounded bg-[#EAF5DC] hover:bg-[#DCF0C2] dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 text-[#3F6B12] dark:text-emerald-300 border border-[#A5CF6E] dark:border-emerald-700 cursor-pointer"
          >
            +
          </button>

          <button
            type="button"
            onClick={handleNegate}
            className="py-2 rounded bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600 cursor-pointer"
          >
            ±
          </button>
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="py-2 rounded bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-600 cursor-pointer"
          >
            0
          </button>
          <button
            type="button"
            onClick={() => handleDigit('.')}
            className="py-2 rounded bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-600 cursor-pointer"
          >
            .
          </button>
          <button
            type="button"
            onClick={handleEquals}
            className="py-2 rounded bg-[#76B82A] hover:bg-[#65A121] text-white font-bold border border-[#54891A] shadow-xs cursor-pointer"
          >
            =
          </button>
        </div>

        {/* Bottom row: reciprocal and percent */}
        <div className="grid grid-cols-2 gap-1.5 mt-1.5 text-xs">
          <button
            type="button"
            onClick={handleReciprocal}
            className="py-1 rounded bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600 cursor-pointer"
          >
            1 / x
          </button>
          <button
            type="button"
            onClick={handlePercent}
            className="py-1 rounded bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600 cursor-pointer"
          >
            %
          </button>
        </div>
      </div>
    </div>
  );
};
