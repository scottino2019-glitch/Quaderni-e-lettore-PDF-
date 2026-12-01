import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Sparkles,
  Loader2,
  AlertCircle,
  FileText,
  MousePointerClick,
} from 'lucide-react';

// Configure local worker bundled with pdfjs-dist
try {
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url
  ).href;
} catch (e) {
  console.warn('PDF.js worker setup fallback', e);
}

interface ExtractedPdfPage {
  pageNumber: number;
  text: string;
}

interface PDFCanvasViewerProps {
  fileData: ArrayBuffer | null;
  fileName: string;
  onSendTextToNotebook: (
    text: string,
    asTrace?: boolean,
    mode?: 'append' | 'replace'
  ) => void;
  onExtractedPages?: (pages: ExtractedPdfPage[]) => void;
  language: string;
}

// Reconstruct readable lines & spacing from PDF.js TextContent items
const extractTextFromPage = async (
  page: pdfjsLib.PDFPageProxy
): Promise<string> => {
  const textContent = await page.getTextContent();
  const lines: string[] = [];
  let currentLine = '';
  let prevX: number | null = null;
  let prevY: number | null = null;
  let prevXEnd: number | null = null;
  let prevYEnd: number | null = null;
  let prevFontSize = 12;
  let prevVertical = false;

  for (const rawItem of textContent.items) {
    const item = rawItem as any;
    if (typeof item.str !== 'string') continue;

    const str = item.str;
    const transform = item.transform || [1, 0, 0, 1, 0, 0];
    const x = transform[4] ?? 0;
    const y = transform[5] ?? 0;
    const isVertical =
      item.dir === 'ttb' ||
      (Math.abs(transform[0] ?? 0) < 0.01 && Math.abs(transform[1] ?? 0) > 0.1);
    const fontSize =
      Math.hypot(transform[0] ?? 0, transform[1] ?? 0) ||
      Math.abs(transform[3] ?? 12) ||
      item.height ||
      12;
    const width = item.width ?? 0;
    const height = item.height ?? fontSize;

    const lineChanged = isVertical
      ? prevX !== null && Math.abs(x - prevX) > Math.max(fontSize, prevFontSize) * 0.5
      : prevY !== null && Math.abs(y - prevY) > Math.max(fontSize, prevFontSize) * 0.5;

    if (lineChanged) {
      if (currentLine.trim()) {
        lines.push(currentLine.trim());
      }
      currentLine = str;
    } else {
      if (currentLine.length > 0 && str.length > 0) {
        if (isVertical && prevVertical && prevYEnd !== null) {
          const gap = Math.abs(prevYEnd - y);
          if (
            gap > Math.max(fontSize, prevFontSize) * 0.3 &&
            !currentLine.endsWith(' ') &&
            !str.startsWith(' ')
          ) {
            currentLine += ' ';
          }
        } else if (!isVertical && prevXEnd !== null) {
          const gap = x - prevXEnd;
          if (
            gap > Math.max(fontSize, prevFontSize) * 0.22 &&
            !currentLine.endsWith(' ') &&
            !str.startsWith(' ')
          ) {
            currentLine += ' ';
          }
        }
      }
      currentLine += str;
    }

    if (item.hasEOL) {
      if (currentLine.trim()) {
        lines.push(currentLine.trim());
      }
      currentLine = '';
      prevX = null;
      prevY = null;
      prevXEnd = null;
      prevYEnd = null;
    } else if (str.length > 0) {
      prevX = x;
      prevY = y;
      prevXEnd = x + width;
      prevYEnd = y - height;
      prevFontSize = fontSize;
      prevVertical = isVertical;
    }
  }

  if (currentLine.trim()) {
    lines.push(currentLine.trim());
  }

  return lines
    .join('\n')
    .normalize('NFC')
    .replace(/[\u200B-\u200D\uFEFF\u00AD]/g, '')
    .trim();
};

const chunkLongSegment = (segment: string, maxLen: number): string[] => {
  if (segment.length <= maxLen) return [segment];
  const words = segment.split(/\s+/).filter(Boolean);
  if (words.length <= 1) {
    // CJK or unbroken string: slice cleanly by character count
    const chars = Array.from(segment);
    const chunks: string[] = [];
    for (let i = 0; i < chars.length; i += maxLen) {
      chunks.push(chars.slice(i, i + maxLen).join(''));
    }
    return chunks;
  }
  const chunks: string[] = [];
  let cur = '';
  for (const w of words) {
    if (!cur) {
      cur = w;
    } else if ((cur + ' ' + w).length <= maxLen) {
      cur += ' ' + w;
    } else {
      chunks.push(cur);
      cur = w;
    }
  }
  if (cur) chunks.push(cur);
  return chunks;
};

const splitIntoSentences = (fullText: string, language: string): string[] => {
  if (!fullText.trim()) return [];

  const rawLines = fullText
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);

  const sentences: string[] = [];

  for (const line of rawLines) {
    if (language === 'chinese') {
      const parts = line.match(/[^。！？；.!?;]+[。！？；.!?;]*/g);
      if (parts && parts.length > 0) {
        for (const p of parts) {
          const trimmed = p.trim();
          if (trimmed) sentences.push(...chunkLongSegment(trimmed, 60));
        }
      } else {
        sentences.push(...chunkLongSegment(line, 60));
      }
    } else if (language === 'russian') {
      const parts = line
        .split(/(?<=[.!?;])\s+/)
        .map((s) => s.trim())
        .filter(Boolean);
      for (const p of parts) {
        sentences.push(...chunkLongSegment(p, 120));
      }
    } else {
      const parts = line
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter(Boolean);
      for (const p of parts) {
        sentences.push(...chunkLongSegment(p, 80));
      }
    }
  }

  return sentences;
};

export const PDFCanvasViewer: React.FC<PDFCanvasViewerProps> = ({
  fileData,
  fileName,
  onSendTextToNotebook,
  onExtractedPages,
  language,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const onExtractedPagesRef = useRef(onExtractedPages);
  onExtractedPagesRef.current = onExtractedPages;

  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [scale, setScale] = useState<number>(1.2);
  const [rotation, setRotation] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [transcribingAll, setTranscribingAll] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [pageText, setPageText] = useState<string>('');
  const [extractedSentences, setExtractedSentences] = useState<string[]>([]);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [tracedIdx, setTracedIdx] = useState<number | null>(null);
  const [copiedScope, setCopiedScope] = useState<'page' | 'all' | 'trace-page' | 'trace-all' | null>(null);
  const [showExtractedPanel, setShowExtractedPanel] = useState<boolean>(true);

  // Load PDF document from ArrayBuffer
  useEffect(() => {
    if (!fileData || fileData.byteLength === 0) return;

    let isMounted = true;
    let loadingTask: any = null;
    setLoading(true);
    setError(null);

    const loadPDF = async () => {
      try {
        // Clone the ArrayBuffer to ensure it is never detached from React state
        const bufferClone = new Uint8Array(fileData.slice(0));
        const version = pdfjsLib.version || '6.5.438';
        loadingTask = pdfjsLib.getDocument({
          data: bufferClone,
          cMapUrl: `https://cdn.jsdelivr.net/npm/pdfjs-dist@${version}/cmaps/`,
          cMapPacked: true,
          standardFontDataUrl: `https://cdn.jsdelivr.net/npm/pdfjs-dist@${version}/standard_fonts/`,
        });

        const doc: pdfjsLib.PDFDocumentProxy = await loadingTask.promise;
        if (!isMounted) return;

        setPdfDoc(doc);
        setTotalPages(doc.numPages);
        setCurrentPage(1);
        setLoading(false);

        // Extract text from all pages so "Testo Estratto" tab reflects real PDF content
        if (onExtractedPagesRef.current) {
          const pages: ExtractedPdfPage[] = [];
          for (let p = 1; p <= doc.numPages; p++) {
            if (!isMounted) return;
            const page = await doc.getPage(p);
            const text = await extractTextFromPage(page);
            pages.push({ pageNumber: p, text });
          }
          if (isMounted) {
            onExtractedPagesRef.current(pages);
          }
        }
      } catch (err: any) {
        if (!isMounted) return;
        console.error('Error loading PDF:', err);
        setError(
          err?.message ||
            'Impossibile visualizzare il file PDF. Assicurati che non sia protetto o danneggiato.'
        );
        setLoading(false);
      }
    };

    loadPDF();

    return () => {
      isMounted = false;
      if (loadingTask) {
        try {
          loadingTask.destroy();
        } catch (_) {}
      }
    };
  }, [fileData]);

  // Render current page onto canvas and extract text
  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;

    let renderTask: pdfjsLib.RenderTask | null = null;
    let isCancelled = false;

    const renderPage = async () => {
      try {
        const page = await pdfDoc.getPage(currentPage);
        if (isCancelled) return;

        const fullText = await extractTextFromPage(page);
        if (isCancelled) return;
        setPageText(fullText);
        setExtractedSentences(splitIntoSentences(fullText, language));

        // Render onto Canvas with High-DPI support
        const viewport = page.getViewport({ scale: scale, rotation: rotation });
        const canvas = canvasRef.current;
        if (!canvas) return;

        const context = canvas.getContext('2d');
        if (!context) return;

        const pixelRatio = window.devicePixelRatio || 1;
        canvas.height = viewport.height * pixelRatio;
        canvas.width = viewport.width * pixelRatio;
        canvas.style.height = `${viewport.height}px`;
        canvas.style.width = `${viewport.width}px`;

        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

        renderTask = page.render({
          canvasContext: context,
          canvas: canvas,
          viewport: viewport,
        });

        await renderTask.promise;
      } catch (err: any) {
        if (err?.name !== 'RenderingCancelledException') {
          console.error('Page render error:', err);
        }
      }
    };

    renderPage();

    return () => {
      isCancelled = true;
      if (renderTask) {
        renderTask.cancel();
      }
    };
  }, [pdfDoc, currentPage, scale, rotation, language]);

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

  const handleTranscribePage = () => {
    if (!pageText) return;
    onSendTextToNotebook(pageText, false, 'replace');
    setCopiedScope('page');
    setTimeout(() => setCopiedScope(null), 1500);
  };

  const handleTracePage = () => {
    if (!pageText) return;
    onSendTextToNotebook(pageText, true, 'replace');
    setCopiedScope('trace-page');
    setTimeout(() => setCopiedScope(null), 1500);
  };

  const handleTranscribeAllPages = async () => {
    if (!pdfDoc) return;
    setTranscribingAll(true);
    try {
      const pageTexts: string[] = [];
      for (let p = 1; p <= pdfDoc.numPages; p++) {
        const page = await pdfDoc.getPage(p);
        const text = await extractTextFromPage(page);
        if (text) pageTexts.push(text);
      }
      const combined = pageTexts.join('\n');
      if (combined) {
        onSendTextToNotebook(combined, false, 'replace');
        setCopiedScope('all');
        setTimeout(() => setCopiedScope(null), 1500);
      }
    } catch (err) {
      console.error('Error extracting all PDF pages:', err);
    } finally {
      setTranscribingAll(false);
    }
  };

  const handleTraceAllPages = async () => {
    if (!pdfDoc) return;
    setTranscribingAll(true);
    try {
      const pageTexts: string[] = [];
      for (let p = 1; p <= pdfDoc.numPages; p++) {
        const page = await pdfDoc.getPage(p);
        const text = await extractTextFromPage(page);
        if (text) pageTexts.push(text);
      }
      const combined = pageTexts.join('\n');
      if (combined) {
        onSendTextToNotebook(combined, true, 'replace');
        setCopiedScope('trace-all');
        setTimeout(() => setCopiedScope(null), 1500);
      }
    } catch (err) {
      console.error('Error extracting all PDF pages for trace:', err);
    } finally {
      setTranscribingAll(false);
    }
  };

  const handleZoomIn = () => setScale((s) => Math.min(s + 0.2, 2.5));
  const handleZoomOut = () => setScale((s) => Math.max(s - 0.2, 0.6));
  const handleRotate = () => setRotation((r) => (r + 90) % 360);

  return (
    <div className="h-full flex flex-col bg-slate-100 overflow-hidden select-none">
      {/* PDF Action & Navigation Toolbar */}
      <div className="px-3 py-2 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0 shadow-2xs z-10">
        {/* File name & page count */}
        <div className="flex items-center gap-2 min-w-0">
          <FileText className="w-4 h-4 text-rose-600 shrink-0" />
          <span
            className="text-xs font-bold text-slate-800 truncate max-w-[140px] md:max-w-[200px]"
            title={fileName}
          >
            {fileName}
          </span>
        </div>

        {/* Page Switcher */}
        <div className="flex items-center gap-1.5 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 text-xs font-semibold">
          <button
            disabled={currentPage <= 1 || loading}
            onClick={() => setCurrentPage((p) => p - 1)}
            className="p-1 hover:bg-white rounded disabled:opacity-30 disabled:pointer-events-none transition"
            title="Pagina precedente"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <span className="font-mono text-slate-700">
            {currentPage} / {totalPages || 1}
          </span>
          <button
            disabled={currentPage >= totalPages || loading}
            onClick={() => setCurrentPage((p) => p + 1)}
            className="p-1 hover:bg-white rounded disabled:opacity-30 disabled:pointer-events-none transition"
            title="Pagina successiva"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Zoom & Controls */}
        <div className="flex items-center gap-1">
          <button
            onClick={handleZoomOut}
            className="p-1.5 bg-white hover:bg-slate-50 border border-slate-300 rounded text-slate-700 transition"
            title="Riduci Zoom"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-[11px] font-mono font-bold text-slate-600 px-1">
            {Math.round(scale * 100)}%
          </span>
          <button
            onClick={handleZoomIn}
            className="p-1.5 bg-white hover:bg-slate-50 border border-slate-300 rounded text-slate-700 transition"
            title="Aumenta Zoom"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleRotate}
            className="p-1.5 bg-white hover:bg-slate-50 border border-slate-300 rounded text-slate-700 transition ml-1"
            title="Ruota di 90°"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>

          {/* Toggle extracted text sidebar */}
          <button
            onClick={() => setShowExtractedPanel(!showExtractedPanel)}
            className={`px-2.5 py-1 text-xs font-bold rounded border transition flex items-center gap-1 ml-1 ${
              showExtractedPanel
                ? 'bg-rose-50 border-rose-300 text-rose-700'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
            title="Mostra / Nascondi testo estratto con pulsanti di trascrizione rapida"
          >
            <MousePointerClick className="w-3.5 h-3.5" />
            <span>Trascrizione</span>
          </button>
        </div>
      </div>

      {/* Main Area: Rendered Canvas + Optional Extracted Text Side Drawer */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Canvas Scrollable Stage */}
        <div
          ref={containerRef}
          className="flex-1 overflow-auto p-4 flex justify-center items-start bg-slate-200/80"
        >
          {loading && (
            <div className="flex flex-col items-center justify-center p-12 text-slate-500 gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-rose-600" />
              <p className="text-xs font-semibold">
                Caricamento e rendering del PDF in corso...
              </p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 p-4 rounded-lg text-red-800 text-xs flex items-start gap-2 max-w-md my-auto">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
              <div>
                <p className="font-bold">Errore di visualizzazione PDF</p>
                <p className="mt-1">{error}</p>
              </div>
            </div>
          )}

          {!loading && !error && (
            <div className="bg-white rounded shadow-md border border-slate-300 overflow-hidden flex items-center justify-center my-auto transition-all">
              <canvas ref={canvasRef} className="block mx-auto max-w-full" />
            </div>
          )}
        </div>

        {/* Extracted Text Bar with 1-Click Transcribe */}
        {showExtractedPanel && !loading && (
          <div className="w-full md:w-64 lg:w-72 bg-white border-t md:border-t-0 md:border-l border-slate-200 flex flex-col shrink-0 overflow-hidden shadow-2xs">
            <div className="p-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-1.5">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5 shrink-0">
                <Sparkles className="w-3.5 h-3.5 text-rose-600" />
                Pagina {currentPage}
              </span>
              <div className="flex items-center gap-1 flex-wrap justify-end">
                {pageText && (
                  <>
                    <button
                      onClick={handleTracePage}
                      className="text-[11px] font-semibold text-slate-700 hover:bg-slate-200 bg-white px-2 py-0.5 rounded border border-slate-300 transition"
                      title="Usa il testo di questa pagina come guida ricalco"
                    >
                      {copiedScope === 'trace-page' ? 'Aggiunto!' : 'Ricalco'}
                    </button>
                    <button
                      onClick={handleTranscribePage}
                      className="text-[11px] font-bold text-rose-600 hover:text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200 transition"
                      title="Trascrivi tutto il testo di questa pagina nel quaderno"
                    >
                      {copiedScope === 'page'
                        ? 'Inserito!'
                        : totalPages > 1
                        ? 'Pagina'
                        : 'Tutto'}
                    </button>
                  </>
                )}
                {totalPages > 1 && (
                  <>
                    <button
                      disabled={transcribingAll}
                      onClick={handleTraceAllPages}
                      className="text-[11px] font-semibold text-slate-700 hover:bg-slate-200 disabled:opacity-50 bg-white px-2 py-0.5 rounded border border-slate-300 transition"
                      title="Usa tutte le pagine del PDF come guida ricalco"
                    >
                      {transcribingAll
                        ? '...'
                        : copiedScope === 'trace-all'
                        ? 'Aggiunto!'
                        : 'Ricalco PDF'}
                    </button>
                    <button
                      disabled={transcribingAll}
                      onClick={handleTranscribeAllPages}
                      className="text-[11px] font-bold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 px-2 py-0.5 rounded transition"
                      title="Trascrivi tutte le pagine del PDF nel quaderno"
                    >
                      {transcribingAll
                        ? '...'
                        : copiedScope === 'all'
                        ? 'Inserito!'
                        : 'Tutto PDF'}
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
              {extractedSentences.length > 0 ? (
                extractedSentences.map((sentence, idx) => (
                  <div
                    key={idx}
                    className="p-2 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded text-xs transition flex flex-col gap-1.5"
                  >
                    <p className="text-slate-800 font-medium leading-snug break-words select-text">
                      {sentence}
                    </p>
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => handleTraceSentence(sentence, idx)}
                        className="px-2 py-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded text-[11px] font-semibold transition"
                        title="Aggiungi questa frase alla guida ricalco"
                      >
                        {tracedIdx === idx ? 'Aggiunto!' : '+ Ricalco'}
                      </button>
                      <button
                        onClick={() => handleCopySentence(sentence, idx)}
                        className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded text-[11px] font-bold transition flex items-center gap-1"
                        title="Aggiungi questa frase nel foglio a sinistra"
                      >
                        {copiedIdx === idx ? 'Inserito!' : 'Trascrivi'}
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 text-center py-6">
                  {pageText
                    ? pageText
                    : 'Nessun testo rilevato su questa pagina (il PDF potrebbe contenere immagini scansionate).'}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
