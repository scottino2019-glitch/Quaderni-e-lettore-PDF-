import React from 'react';
import { X, BookOpen, Sparkles, Check, ArrowRight } from 'lucide-react';
import { SAMPLE_DOCUMENTS } from '../data/samples';
import { LanguageType, SampleDocument } from '../types';

interface SamplePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectSample: (sample: SampleDocument) => void;
  currentLanguage: LanguageType;
}

export const SamplePickerModal: React.FC<SamplePickerModalProps> = ({
  isOpen,
  onClose,
  onSelectSample,
  currentLanguage,
}) => {
  const [filterLang, setFilterLang] = React.useState<LanguageType>(currentLanguage);

  React.useEffect(() => {
    setFilterLang(currentLanguage);
  }, [currentLanguage]);

  if (!isOpen) return null;

  const filteredSamples = SAMPLE_DOCUMENTS.filter(
    (s) => s.language === filterLang
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-rose-100 flex items-center justify-center text-rose-600 font-bold">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-800">
                Libreria Testi di Esercizio & PDF
              </h2>
              <p className="text-xs text-slate-500">
                Seleziona un'opera letteraria o brano di studio per la trascrizione
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Language Tabs */}
        <div className="px-6 pt-4 pb-2 flex gap-2 border-b border-slate-100 bg-white">
          <button
            onClick={() => setFilterLang('korean')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
              filterLang === 'korean'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <span>🇰🇷 Coreano (Wongonji)</span>
          </button>
          <button
            onClick={() => setFilterLang('chinese')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
              filterLang === 'chinese'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <span>🇨🇳 Cinese (Tianzige / Mizige)</span>
          </button>
          <button
            onClick={() => setFilterLang('russian')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
              filterLang === 'russian'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <span>🇷🇺 Russo (Propisi)</span>
          </button>
        </div>

        {/* Samples List */}
        <div className="p-6 overflow-y-auto space-y-4 custom-scrollbar flex-1 bg-slate-50/30">
          {filteredSamples.map((sample) => (
            <div
              key={sample.id}
              onClick={() => {
                onSelectSample(sample);
                onClose();
              }}
              className="bg-white p-4 rounded-xl border border-slate-200 hover:border-rose-400 hover:shadow-md transition cursor-pointer group flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-bold uppercase tracking-wider">
                    {sample.category}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {sample.pages.length} {sample.pages.length === 1 ? 'pagina' : 'pagine'}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-800 group-hover:text-rose-600 transition">
                  {sample.title}
                </h3>
                <p className="text-xs text-slate-500 line-clamp-1">
                  {sample.subtitle}
                </p>
                <p className="text-[11px] text-slate-400 italic">
                  {sample.pdfDescription}
                </p>
              </div>

              <button className="px-3.5 py-1.5 bg-slate-100 group-hover:bg-rose-600 text-slate-700 group-hover:text-white rounded-lg text-xs font-bold transition flex items-center gap-1 shrink-0 self-end sm:self-center">
                <span>Carica Testo</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
