import React, { useRef, useEffect } from 'react';
import { Trash2, Printer, Eye, EyeOff } from 'lucide-react';
import { KoreanGridType, PageSheetData } from '../types';

interface WongonjiNotebookProps {
  pageData: PageSheetData;
  onUpdateCells: (newCells: string[]) => void;
  onUpdateMetadata: (updates: Partial<PageSheetData>) => void;
  onClear: () => void;
}

export const WongonjiNotebook: React.FC<WongonjiNotebookProps> = ({
  pageData,
  onUpdateCells,
  onUpdateMetadata,
  onClear,
}) => {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [activeCellIndex, setActiveCellIndex] = React.useState<number>(0);

  const total = 100;
  const cols = 10;
  const cells = pageData.cells || [];
  const traceChars = pageData.traceText ? Array.from(pageData.traceText) : [];

  // Ensure cells array has 100 items
  useEffect(() => {
    if (cells.length !== total) {
      const updated = Array(total).fill('');
      for (let i = 0; i < Math.min(cells.length, total); i++) {
        updated[i] = cells[i] || '';
      }
      onUpdateCells(updated);
    }
  }, [total]);

  // Focus first cell on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      inputRefs.current[0]?.focus();
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const handleCellChange = (index: number, value: string) => {
    const newCells = [...cells];
    
    // Space moves to next cell
    if (value.includes(' ')) {
      newCells[index] = '';
      onUpdateCells(newCells);
      moveToCell(index + 1);
      return;
    }

    const char = value.length > 0 ? value.slice(-1) : '';
    newCells[index] = char;
    onUpdateCells(newCells);

    if (char && index < total - 1) {
      moveToCell(index + 1);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && (!cells[index] || cells[index] === '')) {
      e.preventDefault();
      moveToCell(index - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      moveToCell(index + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      moveToCell(index - 1);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      moveToCell(index + cols);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      moveToCell(index - cols);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const nextRowStart = Math.floor(index / cols + 1) * cols;
      if (nextRowStart < total) {
        moveToCell(nextRowStart);
      }
    }
  };

  const moveToCell = (targetIndex: number) => {
    if (targetIndex >= 0 && targetIndex < total) {
      setActiveCellIndex(targetIndex);
      const targetInput = inputRefs.current[targetIndex];
      if (targetInput) {
        targetInput.focus();
        targetInput.select();
      }
    }
  };

  const filledCount = cells.filter(Boolean).length;

  return (
    <div className="h-full flex flex-col bg-[#F3F4F6] overflow-hidden">
      {/* Sheet Controls Bar */}
      <div className="bg-white border-b border-slate-200 px-4 py-2.5 flex items-center justify-between gap-2 shrink-0 no-print">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-600"></span>
          <span className="text-xs font-bold text-slate-800">
            Foglio Wongonji (Coreano)
          </span>
          <span className="text-[11px] font-mono font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
            {filledCount}/100 celle
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Trace Guide Button */}
          <button
            onClick={() => onUpdateMetadata({ showTraceGuide: !pageData.showTraceGuide })}
            className={`px-2.5 py-1 text-xs font-semibold rounded border transition flex items-center gap-1 ${
              pageData.showTraceGuide
                ? 'bg-rose-50 border-rose-300 text-rose-700'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
            title="Mostra caratteri guida da ricalcare"
          >
            {pageData.showTraceGuide ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>Ricalco</span>
          </button>

          {/* Clear Sheet */}
          <button
            onClick={onClear}
            className="px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 border border-red-200 rounded transition flex items-center gap-1"
            title="Cancella tutto il foglio"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Svuota</span>
          </button>

          {/* Print */}
          <button
            onClick={() => window.print()}
            className="px-3 py-1 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded transition flex items-center gap-1"
            title="Stampa foglio"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Stampa</span>
          </button>
        </div>
      </div>

      {/* Sheet Container: Centered realistic paper */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 flex justify-center items-start">
        <div className="print-page w-full max-w-[540px] bg-white rounded shadow-sm border border-slate-300 p-5 md:p-6 box-border">
          {/* Header on Paper */}
          <div className="flex justify-between items-end border-b-2 border-rose-600 pb-1.5 mb-4 text-rose-600 font-bold">
            <span className="font-korean text-lg font-bold">원고지 (Wongonji)</span>
            <span className="text-xs text-slate-400 font-normal">
              Data: {pageData.date || new Date().toLocaleDateString('it-IT')}
            </span>
          </div>

          {/* The 10x10 Wongonji Grid */}
          <div className="grid grid-cols-10 border-t-2 border-l-2 border-rose-600 bg-white select-none">
            {Array.from({ length: total }).map((_, index) => {
              const charValue = cells[index] || '';
              const ghostChar = pageData.showTraceGuide && traceChars[index] ? traceChars[index] : '';
              const isActive = activeCellIndex === index;

              return (
                <div
                  key={index}
                  onClick={() => moveToCell(index)}
                  className={`wongonji-box with-cross text-rose-600 cursor-text ${
                    isActive ? 'bg-rose-50/90 ring-2 ring-rose-600 ring-inset z-10' : 'hover:bg-slate-50/80'
                  }`}
                  style={{
                    borderRight: '1px solid #e11d48',
                    borderBottom: '1px solid #e11d48',
                    aspectRatio: '1/1',
                  }}
                >
                  {/* Ghost Trace Guide */}
                  {ghostChar && !charValue && (
                    <span className="absolute inset-0 flex items-center justify-center font-korean text-2xl font-bold text-slate-300 pointer-events-none select-none">
                      {ghostChar}
                    </span>
                  )}

                  {/* Cell Input: 1.8rem Font */}
                  <input
                    ref={(el) => (inputRefs.current[index] = el)}
                    id={`wongonji-cell-${index}`}
                    type="text"
                    value={charValue}
                    onChange={(e) => handleCellChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onFocus={() => setActiveCellIndex(index)}
                    className="wongonji-cell-input w-full h-full text-center font-korean text-2xl font-semibold text-slate-900 bg-transparent outline-none z-10 p-0"
                    maxLength={2}
                    autoComplete="off"
                    spellCheck={false}
                  />
                </div>
              );
            })}
          </div>

          {/* Sheet Footer */}
          <div className="mt-3 text-center text-[11px] text-slate-400 no-print">
            Clicca su una casella e scrivi. Premi <strong>Spazio</strong> per avanzare.
          </div>
        </div>
      </div>
    </div>
  );
};
