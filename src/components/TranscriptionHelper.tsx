import React from 'react';
import { Sparkles, ArrowRight, Check, Eye, Copy, AlignLeft } from 'lucide-react';
import { LanguageType } from '../types';

interface TranscriptionHelperProps {
  language: LanguageType;
  selectedText: string;
  onSendToNotebook: (text: string, asTrace?: boolean) => void;
  completedCharsCount: number;
  totalCharsTarget: number;
}

export const TranscriptionHelper: React.FC<TranscriptionHelperProps> = ({
  language,
  selectedText,
  onSendToNotebook,
  completedCharsCount,
  totalCharsTarget,
}) => {
  const currentSnippet = selectedText || (
    language === 'korean' ? '안녕하세요. 한국어 공부를 시작합니다.' :
    language === 'chinese' ? '千里之行，始于足下。' :
    'Я вас любил: любовь еще, быть может...'
  );

  const getLanguageTheme = () => {
    switch (language) {
      case 'korean':
        return {
          bg: 'bg-rose-50',
          border: 'border-rose-200/80',
          iconBg: 'bg-rose-200',
          iconText: 'text-rose-700',
          title: 'text-rose-900',
          desc: 'text-rose-700',
          bar: 'bg-rose-500',
          btn: 'bg-rose-600 hover:bg-rose-700 text-white',
        };
      case 'chinese':
        return {
          bg: 'bg-emerald-50',
          border: 'border-emerald-200/80',
          iconBg: 'bg-emerald-200',
          iconText: 'text-emerald-700',
          title: 'text-emerald-900',
          desc: 'text-emerald-700',
          bar: 'bg-emerald-500',
          btn: 'bg-emerald-600 hover:bg-emerald-700 text-white',
        };
      case 'russian':
        return {
          bg: 'bg-indigo-50',
          border: 'border-indigo-200/80',
          iconBg: 'bg-indigo-200',
          iconText: 'text-indigo-700',
          title: 'text-indigo-900',
          desc: 'text-indigo-700',
          bar: 'bg-indigo-500',
          btn: 'bg-indigo-600 hover:bg-indigo-700 text-white',
        };
    }
  };

  const theme = getLanguageTheme();
  const progressPercent = totalCharsTarget > 0 
    ? Math.min(100, Math.round((completedCharsCount / totalCharsTarget) * 100))
    : 0;

  return (
    <div className={`${theme.bg} rounded-xl border ${theme.border} p-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between no-print shadow-2xs`}>
      <div className="flex items-center gap-3 min-w-0">
        <div className={`w-10 h-10 ${theme.iconBg} rounded-lg flex items-center justify-center ${theme.iconText} shrink-0`}>
          <Sparkles className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className={`${theme.title} text-xs font-bold uppercase tracking-wider`}>
              Trascrizione Sincronizzata in Tempo Reale
            </h3>
            <span className="text-[10px] font-bold px-1.5 py-0.2 bg-white/80 rounded text-slate-700 border border-slate-200/60">
              {progressPercent}% completato
            </span>
          </div>
          <p className={`${theme.desc} text-xs truncate max-w-md mt-0.5 font-medium`}>
            "{currentSnippet}"
          </p>
          
          {/* Progress bar */}
          <div className="mt-2 h-1.5 w-48 sm:w-64 bg-slate-200/70 rounded-full overflow-hidden">
            <div 
              className={`h-full ${theme.bar} transition-all duration-300 rounded-full`}
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
        <button
          onClick={() => onSendToNotebook(currentSnippet, true)}
          className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow-2xs"
          title="Imposta come testo guida trasparente da ricalcare"
        >
          <Eye className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Imposta</span> Guida Ricalco
        </button>

        <button
          onClick={() => onSendToNotebook(currentSnippet, false)}
          className={`px-3 py-1.5 ${theme.btn} rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow-2xs`}
          title="Compila direttamente le caselle con questo testo"
        >
          <Copy className="w-3.5 h-3.5" />
          Trascrivi Caselle
        </button>
      </div>
    </div>
  );
};
