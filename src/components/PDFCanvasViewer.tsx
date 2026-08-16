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
  MousePointerClick
} from 'lucide-react';

// Configure worker
try {
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version || '4.10.38'}/pdf.worker.min.mjs`;
} catch (e) {
  console.warn('PDF.js worker setup fallback', e);
}

interface PDFCanvasViewerProps {
  fileData: ArrayBuffer | null;
  fileName: string;
  onSendTextToNotebook: (text: string, asTrace?: boolean) => void;
  language: string;
}

export const PDFCanvasViewer: React.FC<PDFCanvasViewerProps> = ({
  fileData,
  fileName,
  onSendTextToNotebook,
  language,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [scale, setScale] = useState<number>(1.2);
  const [rotation, setRotation] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [pageText, setPageText] = useState<string>('');
  const [extractedSentences, setExtractedSentences] = useState<string[]>([]);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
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
        loadingTask = pdfjsLib.getDocument({
          data: bufferClone,
          cMapUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@' + (pdfjsLib.version || '4.10.38') + '/cmaps/',
          cMapPacked: true,
        });

        const doc = await loadingTask.promise;
        if (!isMounted) return;

        setPdfDoc(doc);
        setTotalPages(doc.numPages);
        setCurrentPage(1);
        setLoading(false);
      } catch (err: any) {
        if (!isMounted) return;
        console.error('Error loading PDF:', err);
        setError(err?.message || 'Impossibile visualizzare il file PDF. Assicurati che non sia protetto o danneggiato.');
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

        // Extract text content from this page
        const textContent = await page.getTextContent();
        const textItems = textContent.items
          .map((item: any) => item.str || '')
          .filter(Boolean);
        
        const fullText = textItems.join(' ').replace(/\s+/g, ' ').trim();
        setPageText(fullText);

        // Split text into meaningful lines/sentences based on language
        let sentences: string[] = [];
        if (language === 'chinese') {
          const items = fullText.split(/([。！？；\n]+)/).filter((s) => s.trim().length > 0);
          for (let i = 0; i < items.length; i += 2) {
            const sentence = items[i] + (items[i + 1] || '');
            if (sentence.trim()) sentences.push(sentence.trim());
          }
        } else if (language === 'russian') {
          sentences = fullText
            .split(/(?<=[.!?;])\s+|\n+/)
            .map((s) => s.trim())
            .filter((s) => s.length > 0);
        } else {
          sentences = fullText
            .split(/(?<=[.!?])\s+|\n+/)
            .map((s) => s.trim())
            .filter((s) => s.length > 0);
        }

        // If no punctuation or few sentences, break by length chunks (~40 chars)
        if (sentences.length <= 1 && fullText.length > 50) {
          const words = fullText.split(' ');
          const chunked: string[] = [];
          let cur = '';
          for (const w of words) {
            if ((cur + ' ' + w).length <= 45) {
              cur = cur ? cur + ' ' + w : w;
            } else {
              if (cur) chunked.push(cur);
              cur = w;
            }
          }
          if (cur) chunked.push(cur);
          sentences = chunked;
        }

        setExtractedSentences(sentences);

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
    onSendTextToNotebook(text, false);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1500);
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
          <span className="text-xs font-bold text-slate-800 truncate max-w-[140px] md:max-w-[200px]" title={fileName}>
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
              <p className="text-xs font-semibold">Caricamento e rendering del PDF in corso...</p>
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
            <div className="p-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-rose-600" />
                Testo Pagina {currentPage}
              </span>
              {pageText && (
                <button
                  onClick={() => onSendTextToNotebook(pageText, false)}
                  className="text-[11px] font-bold text-rose-600 hover:text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200"
                  title="Trascrivi tutto il testo della pagina"
                >
                  Tutto
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
              {extractedSentences.length > 0 ? (
                extractedSentences.map((sentence, idx) => (
                  <div
                    key={idx}
                    className="p-2 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded text-xs transition flex flex-col gap-1.5"
                  >
                    <p className="text-slate-800 font-medium leading-snug break-words">
                      {sentence}
                    </p>
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => handleCopySentence(sentence, idx)}
                        className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded text-[11px] font-bold transition flex items-center gap-1"
                      >
                        {copiedIdx === idx ? 'Inserito!' : 'Trascrivi'}
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 text-center py-6">
                  {pageText ? pageText : 'Nessun testo rilevato su questa pagina (il PDF potrebbe contenere immagini scansionate).'}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
