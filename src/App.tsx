import React, { useState } from 'react';
import { Printer } from 'lucide-react';
import { LanguageType, PageSheetData, SampleDocument } from './types';
import { SAMPLE_DOCUMENTS } from './data/samples';
import { PDFReader } from './components/PDFReader';
import { WongonjiNotebook } from './components/WongonjiNotebook';
import { ChineseNotebook } from './components/ChineseNotebook';
import { RussianPropisiNotebook } from './components/RussianPropisiNotebook';

export default function App() {
  // Current language: korean | chinese | russian
  const [language, setLanguage] = useState<LanguageType>('korean');
  
  // Selected sample document or custom uploaded file
  const [currentSample, setCurrentSample] = useState<SampleDocument | null>(
    SAMPLE_DOCUMENTS[0]
  );
  const [customFile, setCustomFile] = useState<File | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pdfArrayBuffer, setPdfArrayBuffer] = useState<ArrayBuffer | null>(null);

  // Notebook Pages Data per language
  const [koreanPage, setKoreanPage] = useState<PageSheetData>({
    id: 'korean-1',
    pageNumber: 1,
    language: 'korean',
    gridType: 'wongonji-10x10',
    title: '어린 왕자 (Il Piccolo Principe)',
    author: '',
    date: new Date().toLocaleDateString('it-IT'),
    themeColor: 'rose',
    showGuidelines: true,
    showTraceGuide: false,
    traceText: '여섯 살 적에 나는 원시림에 대한 책에서 멋진 그림 하나를 보았다.',
    fontSize: 'lg',
    fontFamily: 'Noto Sans KR',
    cells: Array(100).fill(''),
    lines: [],
  });

  const [chinesePage, setChinesePage] = useState<PageSheetData>({
    id: 'chinese-1',
    pageNumber: 1,
    language: 'chinese',
    gridType: 'tianzige',
    title: '静夜思 - 李白 (Pensieri nella notte)',
    author: '',
    date: new Date().toLocaleDateString('it-IT'),
    themeColor: 'emerald',
    showGuidelines: true,
    showTraceGuide: false,
    traceText: '床前明月光疑是地上霜举头望明月低头思故乡',
    fontSize: 'lg',
    fontFamily: 'Noto Sans SC',
    cells: Array(100).fill(''),
    lines: [],
  });

  const [russianPage, setRussianPage] = useState<PageSheetData>({
    id: 'russian-1',
    pageNumber: 1,
    language: 'russian',
    gridType: 'propisi-slant',
    title: 'Я вас любил... (A.S. Puškin)',
    author: '',
    date: new Date().toLocaleDateString('it-IT'),
    themeColor: 'indigo',
    showGuidelines: true,
    showTraceGuide: false,
    traceText: 'Я вас любил: любовь еще, быть может,\nВ душе моей угасла не совсем;',
    fontSize: 'lg',
    fontFamily: 'Marck Script',
    cells: [],
    lines: Array(8).fill(''),
  });

  // Switch sample document when language changes
  const handleLanguageChange = (newLang: LanguageType) => {
    setLanguage(newLang);
    const matchingSample = SAMPLE_DOCUMENTS.find((s) => s.language === newLang);
    if (matchingSample) {
      handleSelectSample(matchingSample);
    }
  };

  const handleSelectSample = (sample: SampleDocument) => {
    setCurrentSample(sample);
    setCustomFile(null);
    setPdfUrl(null);
    setPdfArrayBuffer(null);
    setLanguage(sample.language);

    if (sample.pages && sample.pages[0]) {
      const pageText = sample.pages[0].text;
      if (sample.language === 'korean') {
        setKoreanPage((prev) => ({
          ...prev,
          title: sample.pages[0].title,
          traceText: pageText,
        }));
      } else if (sample.language === 'chinese') {
        setChinesePage((prev) => ({
          ...prev,
          title: sample.pages[0].title,
          traceText: pageText.replace(/[\s\r\n]+/g, ''),
        }));
      } else if (sample.language === 'russian') {
        const traceContent = sample.textContent && sample.textContent.length > 0 
          ? sample.textContent.join('\n') 
          : pageText;
        setRussianPage((prev) => ({
          ...prev,
          title: sample.pages[0].title,
          traceText: traceContent,
        }));
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCustomFile(file);

    if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
      const url = URL.createObjectURL(file);
      setPdfUrl(url);

      // Read as ArrayBuffer for in-app PDFCanvasViewer
      const bufferReader = new FileReader();
      bufferReader.onload = (event) => {
        const buffer = event.target?.result as ArrayBuffer;
        if (buffer) {
          setPdfArrayBuffer(buffer);
        }
      };
      bufferReader.readAsArrayBuffer(file);

      setCurrentSample({
        id: 'custom-pdf-' + Date.now(),
        title: file.name,
        subtitle: 'Documento PDF caricato',
        language: language,
        category: 'Personalizzato',
        defaultGridType: language === 'korean' ? 'wongonji-10x10' : language === 'chinese' ? 'tianzige' : 'propisi-slant',
        themeColor: language === 'korean' ? 'rose' : language === 'chinese' ? 'emerald' : 'indigo',
        textContent: [file.name],
        pdfDescription: `File: ${file.name}`,
        pages: [
          {
            pageNumber: 1,
            title: file.name,
            text: language === 'korean' 
              ? '여섯 살 적에 나는 원시림에 대한 책에서 멋진 그림 하나를 보았다.' 
              : language === 'chinese' 
              ? '床前明月光疑是地上霜' 
              : 'Я вас любил любовь еще быть может',
            translation: 'Visualizza il PDF nel lettore e trascrivi il testo nel foglio a sinistra.',
            notes: 'Usa il foglio a sinistra per fare gli esercizi di calligrafia.',
          }
        ]
      });
    } else {
      setPdfUrl(null);
      setPdfArrayBuffer(null);
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        if (text) {
          const lines = text.split('\n').filter(Boolean);
          setCurrentSample({
            id: 'custom-' + Date.now(),
            title: file.name,
            subtitle: 'File di testo caricato',
            language: language,
            category: 'Personalizzato',
            defaultGridType: language === 'korean' ? 'wongonji-10x10' : language === 'chinese' ? 'tianzige' : 'propisi-slant',
            themeColor: language === 'korean' ? 'rose' : language === 'chinese' ? 'emerald' : 'indigo',
            textContent: lines.slice(0, 10),
            pdfDescription: `Contenuto da ${file.name}`,
            pages: [
              {
                pageNumber: 1,
                title: file.name,
                text: text.slice(0, 400),
                translation: 'Trascrizione dal file caricato.',
                notes: 'Pratica la calligrafia nel foglio a sinistra.',
              }
            ]
          });
        }
      };
      reader.readAsText(file);
    }
  };

  // Insert text into active notebook
  const handleSendTextToNotebook = (text: string, asTrace: boolean = false) => {
    if (asTrace) {
      if (language === 'korean') {
        setKoreanPage((p) => ({ ...p, traceText: text, showTraceGuide: true }));
      } else if (language === 'chinese') {
        setChinesePage((p) => ({ ...p, traceText: text.replace(/\s+/g, ''), showTraceGuide: true }));
      } else {
        const splitLines = text.includes('\n')
          ? text.split('\n').filter(Boolean)
          : text.split(/(?<=[.!?;])\s+/).filter(Boolean);
        setRussianPage((p) => ({ ...p, traceText: splitLines.join('\n'), showTraceGuide: true }));
      }
      return;
    }

    if (language === 'korean') {
      const cleaned = text.replace(/[\r\n]+/g, ' ');
      const chars = Array.from(cleaned);
      const newCells = [...koreanPage.cells];
      for (let i = 0; i < Math.min(chars.length, newCells.length); i++) {
        newCells[i] = chars[i] === ' ' ? '' : chars[i];
      }
      setKoreanPage((p) => ({ ...p, cells: newCells }));
    } else if (language === 'chinese') {
      const cleaned = text.replace(/[\s\r\n]+/g, '');
      const chars = Array.from(cleaned);
      const newCells = [...chinesePage.cells];
      for (let i = 0; i < Math.min(chars.length, newCells.length); i++) {
        newCells[i] = chars[i];
      }
      setChinesePage((p) => ({ ...p, cells: newCells }));
    } else {
      const splitLines = text.includes('\n')
        ? text.split('\n').filter(Boolean)
        : text.split(/(?<=[.!?;])\s+/).filter(Boolean);
      const newLines = [...russianPage.lines];
      let startIndex = newLines.findIndex((l) => !l.trim());
      if (startIndex === -1) startIndex = 0;

      for (let i = 0; i < splitLines.length; i++) {
        if (startIndex + i < newLines.length) {
          newLines[startIndex + i] = splitLines[i];
        }
      }
      setRussianPage((p) => ({ ...p, lines: newLines }));
    }
  };

  return (
    <div className="h-screen w-screen bg-[#F8FAFC] flex flex-col font-sans overflow-hidden">
      {/* Top Navigation Bar: Clean & Minimal */}
      <header className="h-13 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-6 shrink-0 z-20 no-print">
        {/* Title */}
        <div className="flex items-center gap-2">
          <span className="text-base font-bold text-slate-800 tracking-tight">
            Quaderno Calligrafico & Lettore PDF
          </span>
        </div>

        {/* Center: Language Switcher */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
          <button
            onClick={() => handleLanguageChange('korean')}
            className={`px-3.5 py-1 rounded text-xs font-bold transition flex items-center gap-1.5 ${
              language === 'korean'
                ? 'bg-white text-rose-600 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>🇰🇷</span>
            <span>Coreano (Wongonji)</span>
          </button>
          <button
            onClick={() => handleLanguageChange('chinese')}
            className={`px-3.5 py-1 rounded text-xs font-bold transition flex items-center gap-1.5 ${
              language === 'chinese'
                ? 'bg-white text-emerald-600 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>🇨🇳</span>
            <span>Cinese (Tianzige)</span>
          </button>
          <button
            onClick={() => handleLanguageChange('russian')}
            className={`px-3.5 py-1 rounded text-xs font-bold transition flex items-center gap-1.5 ${
              language === 'russian'
                ? 'bg-white text-indigo-600 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>🇷🇺</span>
            <span>Russo (Propisi)</span>
          </button>
        </div>

        {/* Right: Print Action */}
        <div>
          <button
            onClick={() => window.print()}
            className="bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-1.5 rounded text-xs font-bold transition flex items-center gap-1.5 shadow-2xs"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Stampa Foglio</span>
          </button>
        </div>
      </header>

      {/* Split-Screen Main Layout: Exactly 50% Left (Notebook Sheet) and 50% Right (PDF/Text Reader) */}
      <main className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* LEFT COLUMN: THE AUTHENTIC NOTEBOOK SHEET */}
        <section className="flex-1 w-full md:w-1/2 h-full overflow-hidden flex flex-col">
          {language === 'korean' && (
            <WongonjiNotebook
              pageData={koreanPage}
              onUpdateCells={(cells) => setKoreanPage((p) => ({ ...p, cells }))}
              onUpdateMetadata={(updates) => setKoreanPage((p) => ({ ...p, ...updates }))}
              onClear={() => setKoreanPage((p) => ({ ...p, cells: Array(100).fill('') }))}
            />
          )}

          {language === 'chinese' && (
            <ChineseNotebook
              pageData={chinesePage}
              onUpdateCells={(cells) => setChinesePage((p) => ({ ...p, cells }))}
              onUpdateMetadata={(updates) => setChinesePage((p) => ({ ...p, ...updates }))}
              onClear={() => setChinesePage((p) => ({ ...p, cells: Array(100).fill('') }))}
            />
          )}

          {language === 'russian' && (
            <RussianPropisiNotebook
              pageData={russianPage}
              onUpdateLines={(lines) => setRussianPage((p) => ({ ...p, lines }))}
              onUpdateMetadata={(updates) => setRussianPage((p) => ({ ...p, ...updates }))}
              onClear={() => setRussianPage((p) => ({ ...p, lines: Array(8).fill('') }))}
            />
          )}
        </section>

        {/* RIGHT COLUMN: THE CLEAN PDF / DOCUMENT READER */}
        <section className="flex-1 w-full md:w-1/2 h-full overflow-hidden flex flex-col bg-white">
          <PDFReader
            currentSample={currentSample}
            onSelectSample={handleSelectSample}
            onSendTextToNotebook={handleSendTextToNotebook}
            language={language}
            customFile={customFile}
            pdfArrayBuffer={pdfArrayBuffer}
            onFileUpload={handleFileUpload}
          />
        </section>
      </main>
    </div>
  );
}
