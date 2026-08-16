export type LanguageType = 'korean' | 'chinese' | 'russian';

export type KoreanGridType = 'wongonji-10x10' | 'wongonji-10x15' | 'wongonji-10x20';
export type ChineseGridType = 'tianzige' | 'mizige' | 'pinyin-tianzige';
export type RussianGridType = 'propisi-slant' | 'propisi-standard' | 'ruled-grid';

export type NotebookGridType = KoreanGridType | ChineseGridType | RussianGridType;

export type ThemeColor = 'rose' | 'emerald' | 'indigo' | 'amber' | 'slate';

export interface PageSheetData {
  id: string;
  pageNumber: number;
  language: LanguageType;
  gridType: NotebookGridType;
  title: string;
  author: string;
  date: string;
  themeColor: ThemeColor;
  showGuidelines: boolean;
  showTraceGuide: boolean;
  traceText: string;
  fontSize: 'sm' | 'md' | 'lg' | 'xl';
  fontFamily: string;
  // For grid-based languages (Korean, Chinese)
  cells: string[];
  // For line-based languages (Russian Propisi)
  lines: string[];
  notes?: string;
}

export interface SampleDocument {
  id: string;
  title: string;
  subtitle: string;
  language: LanguageType;
  category: string;
  defaultGridType: NotebookGridType;
  themeColor: ThemeColor;
  textContent: string[];
  pdfDescription: string;
  pages: {
    pageNumber: number;
    title: string;
    text: string;
    translation: string;
    notes?: string;
  }[];
}

export interface PDFState {
  file: File | null;
  fileUrl: string | null;
  fileName: string;
  currentPage: number;
  numPages: number;
  scale: number;
  rotation: number;
  isLoading: boolean;
  error: string | null;
  extractedText: string;
  selectedText: string;
  splitRatio: number; // percentage (e.g. 50 = 50% / 50%)
  viewMode: 'split' | 'pdf-only' | 'notebook-only';
}

export interface OnScreenKey {
  char: string;
  name?: string;
  roman?: string;
  pinyin?: string;
}
