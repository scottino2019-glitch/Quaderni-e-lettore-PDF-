import React, { useRef, useEffect } from 'react';
import { Trash2, Printer, Eye, EyeOff } from 'lucide-react';
import { ChineseGridType, PageSheetData } from '../types';

interface ChineseNotebookProps {
  pageData: PageSheetData;
  onUpdateCells: (newCells: string[]) => void;
  onUpdateMetadata: (updates: Partial<PageSheetData>) => void;
  onClear: () => void;
}

export const ChineseNotebook: React.FC<ChineseNotebookProps> = ({
  pageData,
  onUpdateCells,
  onUpdateMetadata,
  onClear,
}) => {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [activeCellIndex, setActiveCellIndex] = React.useState<number>(0);
  const [guideIntensity, setGuideIntensity] = React.useState<'light' | 'normal' | 'high'>('light');

  const cols = 10;
  const minCells = 100;
  const cells = pageData.cells || [];
  const traceChars = pageData.traceText
    ? Array.from(pageData.traceText.replace(/[\s\r\n]+/g, ''))
    : [];
  const neededFromTrace = pageData.showTraceGuide ? traceChars.length : 0;
  const total = Math.max(
    minCells,
    Math.ceil(Math.max(cells.length, neededFromTrace) / cols) * cols
  );

  // Pad cells array up to total (never truncate existing content)
  useEffect(() => {
    if (cells.length < total) {
      const updated = Array(total).fill('');
      for (let i = 0; i < cells.length; i++) {
        updated[i] = cells[i] || '';
      }
      onUpdateCells(updated);
    }
  }, [cells.length, total]);

  // Focus first cell on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      inputRefs.current[0]?.focus();
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const handleCellChange = (index: number, value: string) => {
    const newCells = Array(total).fill('');
    for (let i = 0; i < cells.length; i++) {
      newCells[i] = cells[i] || '';
    }

    // Space moves to next cell
    if (value.includes(' ')) {
      newCells[index] = '';
      if (index === total - 1) {
        onUpdateCells([...newCells, ...Array(cols).fill('')]);
        setTimeout(() => moveToCell(index + 1, total + cols), 0);
      } else {
        onUpdateCells(newCells);
        moveToCell(index + 1);
      }
      return;
    }

    const char = value.length > 0 ? value.slice(-1) : '';
    newCells[index] = char;

    if (char && index === total - 1) {
      onUpdateCells([...newCells, ...Array(cols).fill('')]);
      setTimeout(() => moveToCell(index + 1, total + cols), 0);
      return;
    }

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

  const moveToCell = (targetIndex: number, maxTotal: number = total) => {
    if (targetIndex >= 0 && targetIndex < maxTotal) {
      setActiveCellIndex(targetIndex);
      const targetInput = inputRefs.current[targetIndex];
      if (targetInput) {
        targetInput.focus();
        targetInput.select();
      }
    }
  };

  const gridType = (pageData.gridType as ChineseGridType) || 'tianzige';
  const filledCount = cells.filter(Boolean).length;

  return (
    <div className="h-full flex flex-col bg-[#F3F4F6] overflow-hidden print-reset">
      {/* Sheet Controls Bar */}
      <div className="bg-white border-b border-slate-200 px-4 py-2.5 flex items-center justify-between gap-2 shrink-0 no-print">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
          <span className="text-xs font-bold text-slate-800">
            Foglio {gridType === 'mizige' ? 'Mizige (米字格)' : 'Tianzige (田字格)'}
          </span>
          <span className="text-[11px] font-mono font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
            {filledCount}/{total} celle
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Format selector */}
          <select
            value={gridType}
            onChange={(e) => onUpdateMetadata({ gridType: e.target.value as ChineseGridType })}
            className="text-xs bg-white border border-slate-300 rounded px-2.5 py-1 text-slate-700 font-semibold outline-none hover:border-emerald-500 cursor-pointer shadow-2xs"
          >
            <option value="tianzige">田字格 (Tianzige - Croce)</option>
            <option value="mizige">米字格 (Mizige - 8 Linee)</option>
          </select>

          {/* Trace Guide Button */}
          <button
            onClick={() => onUpdateMetadata({ showTraceGuide: !pageData.showTraceGuide })}
            className={`px-2.5 py-1 text-xs font-semibold rounded border transition flex items-center gap-1 shadow-2xs ${
              pageData.showTraceGuide
                ? 'bg-emerald-50 border-emerald-300 text-emerald-700 font-bold'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
            title="Mostra caratteri guida da ricalcare"
          >
            {pageData.showTraceGuide ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>Ricalco</span>
          </button>

          {pageData.showTraceGuide && (
            <button
              onClick={() => {
                if (guideIntensity === 'light') setGuideIntensity('normal');
                else if (guideIntensity === 'normal') setGuideIntensity('high');
                else setGuideIntensity('light');
              }}
              className="px-2 py-1 text-xs font-semibold bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded text-slate-700 transition"
              title="Cambia intensità visibilità del ricalco"
            >
              Intensità: {guideIntensity === 'high' ? 'Alta' : guideIntensity === 'normal' ? 'Media' : 'Lieve'}
            </button>
          )}

          {/* Clear Sheet */}
          <button
            onClick={onClear}
            className="px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 border border-red-200 rounded transition flex items-center gap-1 shadow-2xs"
            title="Cancella tutto il foglio"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Svuota</span>
          </button>

          {/* Print */}
          <button
            onClick={() => window.print()}
            className="px-3 py-1 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded transition flex items-center gap-1 shadow-2xs"
            title="Stampa foglio"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Stampa</span>
          </button>
        </div>
      </div>

      {/* Sheet Container: Centered realistic paper */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 flex justify-center items-start print-reset">
        <div className="print-page w-full max-w-[540px] bg-white rounded shadow-sm border border-slate-300 p-5 md:p-6 box-border">
          {/* Header on Paper */}
          <div className="flex justify-between items-end border-b-2 border-emerald-600 pb-1.5 mb-4 text-emerald-700 font-bold">
            <span className="font-chinese text-lg font-bold">
              {gridType === 'mizige' ? '米字格 (Mizige - Griglia a Stella)' : '田字格 (Tianzige - Griglia a Croce)'}
            </span>
            <span className="text-xs text-slate-400 font-normal">
              Data: {pageData.date || new Date().toLocaleDateString('it-IT')}
            </span>
          </div>

          {/* The 10x10 Chinese Grid (100 uniform square cells) */}
          <div className="grid grid-cols-10 border-t-2 border-l-2 border-emerald-600 bg-white select-none shadow-2xs">
            {Array.from({ length: total }).map((_, index) => {
              const charValue = cells[index] || '';
              const ghostChar = pageData.showTraceGuide && traceChars[index] ? traceChars[index] : '';
              const isActive = activeCellIndex === index;

              return (
                <div
                  key={index}
                  onClick={() => moveToCell(index)}
                  className={`relative aspect-square flex items-center justify-center cursor-text transition-colors ${
                    isActive ? 'bg-emerald-50 ring-2 ring-emerald-600 ring-inset z-10' : 'hover:bg-slate-50'
                  }`}
                  style={{
                    borderRight: '1px solid #059669',
                    borderBottom: '1px solid #059669',
                  }}
                >
                  {/* Clean Vector SVG Internal Guidelines */}
                  <svg
                    className="absolute inset-0 w-full h-full pointer-events-none text-emerald-600/35"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                  >
                    {/* Horizontal & Vertical Dashed Center Cross for both Tianzige and Mizige */}
                    <line
                      x1="0"
                      y1="50"
                      x2="100"
                      y2="50"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeDasharray="3 3"
                    />
                    <line
                      x1="50"
                      y1="0"
                      x2="50"
                      y2="100"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeDasharray="3 3"
                    />

                    {/* Mizige (米字格) 8-line Diagonal Guidelines */}
                    {gridType === 'mizige' && (
                      <>
                        <line
                          x1="0"
                          y1="0"
                          x2="100"
                          y2="100"
                          stroke="currentColor"
                          strokeWidth="1"
                          strokeDasharray="3 3"
                        />
                        <line
                          x1="100"
                          y1="0"
                          x2="0"
                          y2="100"
                          stroke="currentColor"
                          strokeWidth="1"
                          strokeDasharray="3 3"
                        />
                      </>
                    )}
                  </svg>

                  {/* Ghost Trace Guide Character */}
                  {ghostChar && !charValue && (
                    <span
                      className={`absolute inset-0 flex items-center justify-center font-chinese text-2xl pointer-events-none select-none z-10 ${
                        guideIntensity === 'light'
                          ? 'font-normal text-emerald-700/20'
                          : guideIntensity === 'normal'
                          ? 'font-normal text-emerald-700/35'
                          : 'font-medium text-emerald-700/50'
                      }`}
                    >
                      {ghostChar}
                    </span>
                  )}

                  {/* Cell Input: 1 Hanzi per cell */}
                  <input
                    ref={(el) => (inputRefs.current[index] = el)}
                    id={`chinese-cell-${index}`}
                    type="text"
                    value={charValue}
                    onChange={(e) => handleCellChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onFocus={() => setActiveCellIndex(index)}
                    className="w-full h-full text-center font-chinese text-2xl font-semibold text-slate-900 bg-transparent outline-none z-20 p-0"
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
            {gridType === 'mizige'
              ? 'Griglia 米字格 con 8 linee guida per bilanciare i tratti diagonali.'
              : 'Griglia 田字格 con croce per centrare i radicali e le proporzioni.'}{' '}
            Premi <strong>Spazio</strong> per avanzare.
          </div>
        </div>
      </div>
    </div>
  );
};
