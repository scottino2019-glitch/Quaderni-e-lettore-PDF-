import React, { useRef, useState } from 'react';
import { Trash2, Printer, Eye, EyeOff, PenTool, Sliders } from 'lucide-react';
import { PageSheetData } from '../types';

interface RussianPropisiNotebookProps {
  pageData: PageSheetData;
  onUpdateLines: (newLines: string[]) => void;
  onUpdateMetadata: (updates: Partial<PageSheetData>) => void;
  onClear: () => void;
}

export const RussianPropisiNotebook: React.FC<RussianPropisiNotebookProps> = ({
  pageData,
  onUpdateLines,
  onUpdateMetadata,
  onClear,
}) => {
  const [useCursive, setUseCursive] = useState(true);
  const [guideIntensity, setGuideIntensity] = useState<'normal' | 'high' | 'light'>('light');
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const minRows = 8;

  // Extract clean lines for tracing from traceText
  const getTraceLines = (): string[] => {
    if (!pageData.traceText) return [];
    
    // If traceText contains newlines, split by \n
    if (pageData.traceText.includes('\n')) {
      return pageData.traceText.split('\n').map((l) => l.trim()).filter(Boolean);
    }

    // If traceText is a paragraph or long sentence, split by punctuation (. ! ? ;) or into ~40 char chunks
    const parts = pageData.traceText
      .split(/(?<=[.!?;])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (parts.length > 1) return parts;

    // If single long text, break into readable row chunks
    const words = pageData.traceText.split(' ');
    const chunked: string[] = [];
    let current = '';
    for (const w of words) {
      if ((current + ' ' + w).length <= 42) {
        current = current ? current + ' ' + w : w;
      } else {
        if (current) chunked.push(current);
        current = w;
      }
    }
    if (current) chunked.push(current);
    return chunked;
  };

  const traceLines = getTraceLines();
  const totalRows = Math.max(
    minRows,
    pageData.lines?.length || 0,
    pageData.showTraceGuide ? traceLines.length : 0
  );
  const lines = Array.from({ length: totalRows }, (_, i) => pageData.lines?.[i] || '');

  const handleLineChange = (index: number, value: string) => {
    const updated = [...lines];
    updated[index] = value;
    onUpdateLines(updated);
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (index < totalRows - 1) {
        inputRefs.current[index + 1]?.focus();
      } else {
        onUpdateLines([...lines, '']);
        setTimeout(() => inputRefs.current[index + 1]?.focus(), 0);
      }
    } else if (e.key === 'ArrowDown' && index < totalRows - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    } else if (e.key === 'ArrowUp' && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    }
  };

  const filledCount = lines.filter(Boolean).length;

  const getGuideOpacityClass = () => {
    if (guideIntensity === 'light') return 'text-indigo-400/20 font-normal';
    if (guideIntensity === 'high') return 'text-indigo-600/45 font-medium';
    return 'text-indigo-500/30 font-normal';
  };

  return (
    <div className="h-full flex flex-col bg-[#F3F4F6] overflow-hidden print-reset">
      {/* Sheet Controls Bar */}
      <div className="bg-white border-b border-slate-200 px-4 py-2.5 flex items-center justify-between gap-2 shrink-0 no-print">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-indigo-600"></span>
          <span className="text-xs font-bold text-slate-800">
            Foglio Propisi (Прописи - Russo)
          </span>
          <span className="text-[11px] font-mono font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
            {filledCount}/{totalRows} righe
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Cursive Font Toggle */}
          <button
            onClick={() => setUseCursive(!useCursive)}
            className={`px-2.5 py-1 text-xs font-semibold rounded border transition flex items-center gap-1 shadow-2xs ${
              useCursive
                ? 'bg-indigo-50 border-indigo-300 text-indigo-700 font-bold'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
            title="Attiva/Disattiva stile corsivo calligrafico"
          >
            <PenTool className="w-3.5 h-3.5" />
            <span>Corsivo</span>
          </button>

          {/* Trace Guide Button */}
          <button
            onClick={() => onUpdateMetadata({ showTraceGuide: !pageData.showTraceGuide })}
            className={`px-2.5 py-1 text-xs font-semibold rounded border transition flex items-center gap-1 shadow-2xs ${
              pageData.showTraceGuide
                ? 'bg-indigo-50 border-indigo-300 text-indigo-700 font-bold ring-1 ring-indigo-300'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
            title="Mostra testo guida da ricalcare"
          >
            {pageData.showTraceGuide ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>Ricalco</span>
          </button>

          {/* Trace Intensity Toggle if active */}
          {pageData.showTraceGuide && (
            <button
              onClick={() => {
                if (guideIntensity === 'high') setGuideIntensity('light');
                else if (guideIntensity === 'light') setGuideIntensity('normal');
                else setGuideIntensity('high');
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
            title="Cancella tutte le righe"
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
        <div className="print-page w-full max-w-[620px] bg-white rounded shadow-sm border border-slate-300 p-5 md:p-6 box-border">
          {/* Header on Paper */}
          <div className="flex justify-between items-end border-b-2 border-indigo-600 pb-1.5 mb-4 text-indigo-700 font-bold">
            <span className="font-russian-cursive text-2xl font-bold">Прописи (Propisi Calligrafiche)</span>
            <span className="text-xs text-slate-400 font-normal">
              Data: {pageData.date || new Date().toLocaleDateString('it-IT')}
            </span>
          </div>

          {/* Propisi Ruled Lines Container */}
          <div className="space-y-3">
            {Array.from({ length: totalRows }).map((_, index) => {
              const lineVal = lines[index] || '';
              const ghostLine = pageData.showTraceGuide && traceLines[index] ? traceLines[index] : '';

              return (
                <div
                  key={index}
                  className="relative rounded overflow-hidden border border-indigo-200 bg-white print-row"
                  style={{ height: '72px' }}
                >
                  {/* Clean Vector SVG Authentic Russian Propisi Guidelines */}
                  <svg
                    className="absolute inset-0 w-full h-full pointer-events-none text-indigo-300"
                    preserveAspectRatio="none"
                    viewBox="0 0 600 72"
                  >
                    {/* Top ascender limit line */}
                    <line x1="0" y1="14" x2="600" y2="14" stroke="#c7d2fe" strokeWidth="0.8" />
                    {/* Waist line (x-height top) */}
                    <line x1="0" y1="28" x2="600" y2="28" stroke="#818cf8" strokeWidth="1" strokeDasharray="3 2" />
                    {/* Baseline (main writing line) */}
                    <line x1="0" y1="50" x2="600" y2="50" stroke="#6366f1" strokeWidth="1.4" />
                    {/* Descender bottom line */}
                    <line x1="0" y1="64" x2="600" y2="64" stroke="#c7d2fe" strokeWidth="0.8" />

                    {/* 65° Slant Lines (Косая линейка) */}
                    {Array.from({ length: 28 }).map((__, sIdx) => {
                      const startX = sIdx * 24 - 20;
                      // dx for 65 deg with height 72 is approx 72 / tan(65) = 72 / 2.14 = 33.6
                      const endX = startX + 34;
                      return (
                        <line
                          key={sIdx}
                          x1={startX}
                          y1="72"
                          x2={endX}
                          y2="0"
                          stroke="#e0e7ff"
                          strokeWidth="0.8"
                        />
                      );
                    })}
                  </svg>

                  {/* Row Index Indicator */}
                  <span className="absolute left-1.5 top-0.5 text-[9px] font-mono font-bold text-indigo-300 select-none no-print">
                    #{index + 1}
                  </span>

                  {/* Ghost Trace Guide Text (Faint watermark aligned underneath input) */}
                  {ghostLine && (
                    <div
                      className={`absolute inset-x-6 top-0 bottom-0 flex items-center select-none pointer-events-none z-0 ${getGuideOpacityClass()} ${
                        useCursive ? 'font-russian-cursive text-2xl tracking-wide' : 'font-sans text-lg'
                      }`}
                      style={{
                        paddingTop: useCursive ? '4px' : '0px',
                      }}
                    >
                      {ghostLine}
                    </div>
                  )}

                  {/* User Input Line */}
                  <input
                    ref={(el) => (inputRefs.current[index] = el)}
                    id={`russian-line-${index}`}
                    type="text"
                    value={lineVal}
                    onChange={(e) => handleLineChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    placeholder={index === 0 && !ghostLine ? 'Scrivi qui in corsivo russo...' : ''}
                    className={`relative w-full h-full px-6 bg-transparent text-slate-900 outline-none z-10 font-medium ${
                      useCursive
                        ? 'font-russian-cursive text-2xl tracking-wide'
                        : 'font-sans text-lg'
                    }`}
                    style={{
                      paddingTop: useCursive ? '4px' : '0px',
                    }}
                    autoComplete="off"
                    spellCheck={false}
                  />
                </div>
              );
            })}
          </div>

          {/* Sheet Footer */}
          <div className="mt-3 text-center text-[11px] text-slate-400 no-print">
            Linee guida con inclinazione classica a 65° per il corsivo russo. Premi <strong>Invio</strong> per passare alla riga successiva.
          </div>
        </div>
      </div>
    </div>
  );
};
