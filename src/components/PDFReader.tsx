import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Upload, 
  ChevronLeft, 
  ChevronRight, 
  Sparkles,
  Type,
  FileCode,
  Layers
} from 'lucide-react';
import { LanguageType, SampleDocument } from '../types';
import { SAMPLE_DOCUMENTS } from '../data/samples';
import { PDFCanvasViewer } from './PDFCanvasViewer';

interface PDFReaderProps {
  currentSample: SampleDocument | null;
  onSelectSample: (sample: SampleDocument) => void;
  onSendTextToNotebook: (
    text: string,
    asTrace?: boolean,
    mode?: 'append' | 'replace'
  ) => void;
  onExtractedPages?: (pages: { pageNumber: number; text: string }[]) => void;
  language: LanguageType;
  customFile: File | null;
  pdfArrayBuffer: ArrayBuffer | null;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const PDFReader: React.FC<PDFReaderProps> = ({
  currentSample,
  onSelectSample,
  onSendTextToNotebook,
  onExtractedPages,
  language,
  customFile,
  pdfArrayBuffer,
  onFileUpload,
}) => {
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [tracedIdx, setTracedIdx] = useState<number | null>(null);
  const [customInput, setCustomInput] = useState<string>('');
  const [viewMode, setViewMode] = useState<'text' | 'pdf'>('text');

  // Filter samples for current language
  const availableSamples = SAMPLE_DOCUMENTS.filter((s) => s.language === language);

  // Reset page and mode when sample or PDF changes
  useEffect(() => {
    setCurrentPage(1);
    if (pdfArrayBuffer) {
      setViewMode('pdf');
    } else {
      setViewMode('text');
    }
  }, [currentSample?.id, pdfArrayBuffer]);

  const activePage = currentSample?.pages[currentPage - 1] || currentSample?.pages[0];
  const totalPages = currentSample?.pages.length || 1;

  const handleCopySentence = (text: string, idx: number) => {
    onSendTextToNotebook(text, false, 'append');
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1500);
  };

  const handleTraceSentence = (text: string, idx: number) => {
    onSendTextToNotebook(text, true, 'append');
    setTracedIdx(idx);
    setTimeout(() => setTracedIdx(null), 1500);
  };

  const handleCopyCustomText = () => {
    if (customInput.trim()) {
      onSendTextToNotebook(customInput.trim(), false, 'append');
      setCustomInput('');
    }
  };

  const getLanguageFontClass = () => {
    if (language === 'korean') return 'font-korean';
    if (language === 'chinese') return 'font-chinese';
    if (language === 'russian') return 'font-sans';
    return 'font-sans';
  };

  // Split text into individual clean sentences for easy copying
  const getSentences = (text?: string): string[] => {
    if (!text) return [];
    const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
    const res: string[] = [];

    for (const line of lines) {
      if (language === 'chinese') {
        const items = line.match(/[^。！？；.!?;]+[。！？；.!?;]*/g);
        if (items && items.length > 0) {
          for (const item of items) {
            const trimmed = item.trim();
            if (trimmed) res.push(trimmed);
          }
        } else {
          res.push(line);
        }
      } else if (language === 'russian') {
        res.push(
          ...line
            .split(/(?<=[.!?;])\s+/)
            .map((s) => s.trim())
            .filter(Boolean)
        );
      } else {
        res.push(
          ...line
            .split(/(?<=[.!?])\s+/)
            .map((s) => s.trim())
            .filter(Boolean)
        );
      }
    }
    return res.length > 0 ? res : [text];
  };

  const sentences = activePage ? getSentences(activePage.text) : [];

  return (
    <div className="h-full flex flex-col bg-white border-l border-slate-200 overflow-hidden">
      {/* Top Bar: Text Selector & PDF Upload */}
      <div className="p-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <span className="text-xs font-bold text-slate-700 whitespace-nowrap">
            Documento:
          </span>
          <select
            value={currentSample?.id || ''}
            onChange={(e) => {
              const found = SAMPLE_DOCUMENTS.find((s) => s.id === e.target.value);
              if (found) onSelectSample(found);
            }}
            className="flex-1 max-w-[240px] bg-white border border-slate-300 rounded px-2.5 py-1 text-xs font-semibold text-slate-800 outline-none hover:border-slate-400 cursor-pointer shadow-2xs"
          >
            {availableSamples.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </div>

        {/* Upload Button */}
        <label className="cursor-pointer px-3 py-1 bg-white hover:bg-slate-100 border border-slate-300 rounded text-xs font-bold text-slate-700 flex items-center gap-1.5 shadow-2xs transition">
          <Upload className="w-3.5 h-3.5 text-slate-500" />
          <span>Carica PDF</span>
          <input
            type="file"
            accept=".pdf,.txt"
            onChange={onFileUpload}
            onClick={(e) => {
              (e.target as HTMLInputElement).value = '';
            }}
            className="hidden"
          />
        </label>
      </div>

      {/* PDF View Toggle if PDF uploaded */}
      {pdfArrayBuffer && (
        <div className="px-3 py-1.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between text-xs shrink-0">
          <span className="font-semibold text-slate-700 truncate max-w-[200px]">
            {customFile?.name || 'File PDF'}
          </span>
          <div className="flex items-center gap-1 bg-white p-0.5 rounded border border-slate-300 shadow-2xs">
            <button
              onClick={() => setViewMode('pdf')}
              className={`px-2.5 py-0.5 rounded text-xs font-bold transition flex items-center gap-1 ${
                viewMode === 'pdf' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="w-3 h-3" />
              <span>Visualizzatore PDF</span>
            </button>
            <button
              onClick={() => setViewMode('text')}
              className={`px-2.5 py-0.5 rounded text-xs font-bold transition flex items-center gap-1 ${
                viewMode === 'text' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3 h-3" />
              <span>Testo Estratto</span>
            </button>
          </div>
        </div>
      )}

      {/* If viewing native in-app PDF Canvas */}
      {viewMode === 'pdf' && pdfArrayBuffer ? (
        <div className="flex-1 overflow-hidden">
          <PDFCanvasViewer
            fileData={pdfArrayBuffer}
            fileName={customFile?.name || 'Documento.pdf'}
            onSendTextToNotebook={onSendTextToNotebook}
            onExtractedPages={onExtractedPages}
            language={language}
          />
        </div>
      ) : (
        /* Text & Guide View */
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#FAFAFA]">
          {activePage ? (
            <>
              {/* Document Header Card */}
              <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-2xs">
                <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      {activePage.title}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {currentSample?.subtitle}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => onSendTextToNotebook(activePage.text, true, 'replace')}
                      className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs font-semibold transition border border-slate-200"
                      title="Imposta l'intero testo come guida ricalco nel foglio"
                    >
                      Ricalco
                    </button>
                    <button
                      onClick={() => onSendTextToNotebook(activePage.text, false, 'replace')}
                      className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-bold transition flex items-center gap-1.5 shadow-2xs"
                      title="Copia l'intero testo nel quaderno"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      <span>Trascrivi Tutto</span>
                    </button>
                  </div>
                </div>

                {/* Translation info */}
                <div className="mt-2.5 p-2.5 bg-amber-50/80 border border-amber-200 rounded text-xs text-amber-900 leading-relaxed">
                  <span className="font-bold">🇮🇹 Traduzione: </span>
                  <span className="italic">{activePage.translation}</span>
                </div>

                {/* Calligraphy note */}
                {activePage.notes && (
                  <div className="mt-2 p-2 bg-blue-50/80 border border-blue-200 rounded text-xs text-blue-900 leading-relaxed">
                    <span className="font-bold">💡 Consiglio: </span>
                    {activePage.notes}
                  </div>
                )}
              </div>

              {/* List of Sentences with 1-Click Copy */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500 px-1">
                  <span>Frasi del testo ({sentences.length})</span>
                  <span className="text-[11px] font-normal text-slate-400">Clicca per trascrivere</span>
                </div>

                {sentences.map((sentence, idx) => (
                  <div
                    key={idx}
                    className="bg-white p-3 rounded-lg border border-slate-200 hover:border-slate-300 shadow-2xs transition flex items-start justify-between gap-3 group"
                  >
                    <div className="flex-1">
                      <span className="text-[10px] font-mono font-bold text-slate-400 block mb-1">
                        #{idx + 1}
                      </span>
                      <p
                        className={`text-slate-900 text-sm font-medium leading-relaxed ${getLanguageFontClass()}`}
                      >
                        {sentence}
                      </p>
                    </div>

                    <div className="flex flex-col gap-1 shrink-0">
                      <button
                        onClick={() => handleCopySentence(sentence, idx)}
                        className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-bold transition shadow-2xs flex items-center gap-1"
                        title="Trascrivi questa frase nel foglio a sinistra"
                      >
                        <span>{copiedIdx === idx ? 'Inserito!' : 'Trascrivi'}</span>
                      </button>

                      <button
                        onClick={() => handleTraceSentence(sentence, idx)}
                        className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[10px] font-semibold transition border border-slate-200"
                        title="Aggiungi questa frase alla guida ricalco nel foglio"
                      >
                        {tracedIdx === idx ? 'Aggiunto!' : '+ Ricalco'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Page Navigator if multi-page */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between bg-white p-2.5 rounded-lg border border-slate-200 text-xs">
                  <button
                    disabled={currentPage <= 1}
                    onClick={() => setCurrentPage((p) => p - 1)}
                    className="px-3 py-1 bg-slate-100 hover:bg-slate-200 rounded font-semibold disabled:opacity-30 disabled:pointer-events-none transition flex items-center gap-1"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Precedente</span>
                  </button>

                  <span className="font-semibold text-slate-700">
                    Pagina {currentPage} di {totalPages}
                  </span>

                  <button
                    disabled={currentPage >= totalPages}
                    onClick={() => setCurrentPage((p) => p + 1)}
                    className="px-3 py-1 bg-slate-100 hover:bg-slate-200 rounded font-semibold disabled:opacity-30 disabled:pointer-events-none transition flex items-center gap-1"
                  >
                    <span>Successiva</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="p-8 text-center text-slate-400 text-xs">
              Nessun testo selezionato. Seleziona un documento o carica un PDF.
            </div>
          )}

          {/* Quick Custom Input Pad */}
          <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-2xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1">
                <Type className="w-3.5 h-3.5 text-slate-500" />
                Scrivi o incolla testo personalizzato:
              </span>
            </div>
            <textarea
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder="Incolla qui un testo da trascrivere nel foglio..."
              rows={2}
              className="w-full text-xs p-2 border border-slate-300 rounded outline-none focus:border-slate-800 resize-none font-sans"
            />
            <div className="flex justify-end gap-2">
              <button
                disabled={!customInput.trim()}
                onClick={() => onSendTextToNotebook(customInput.trim(), true, 'append')}
                className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs font-semibold disabled:opacity-40 transition border border-slate-200"
              >
                Aggiungi a Ricalco
              </button>
              <button
                disabled={!customInput.trim()}
                onClick={handleCopyCustomText}
                className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-bold disabled:opacity-40 transition shadow-2xs"
              >
                Trascrivi nel Foglio
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
