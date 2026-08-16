import React, { useState } from 'react';
import { Keyboard, ChevronDown, ChevronUp, Copy, Sparkles, Volume2 } from 'lucide-react';
import { LanguageType } from '../types';

interface VirtualKeyboardProps {
  language: LanguageType;
  onInsertChar: (char: string) => void;
}

export const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({
  language,
  onInsertChar,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const koreanLayout = {
    categories: [
      { id: 'consonants', name: 'Consonanti' },
      { id: 'vowels', name: 'Vocali' },
      { id: 'double', name: 'Doppie & Complesse' },
    ],
    consonants: ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'],
    vowels: ['ㅏ', 'ㅑ', 'ㅓ', 'ㅕ', 'ㅗ', 'ㅛ', 'ㅜ', 'ㅠ', 'ㅡ', 'ㅣ', 'ㅐ', 'ㅒ', 'ㅔ', 'ㅖ'],
    double: ['ㄲ', 'ㄸ', 'ㅃ', 'ㅆ', 'ㅉ', 'ㅘ', 'ㅙ', 'ㅚ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅢ'],
  };

  const chineseLayout = {
    categories: [
      { id: 'tones', name: 'Toni Pinyin' },
      { id: 'radicals', name: 'Radicali Comuni (部首)' },
      { id: 'punct', name: 'Punteggiatura Cinese' },
    ],
    tones: ['ā', 'á', 'ǎ', 'à', 'ō', 'ó', 'ǒ', 'ò', 'ē', 'é', 'ě', 'è', 'ī', 'í', 'ǐ', 'ì', 'ū', 'ú', 'ǔ', 'ù', 'ǖ', 'ǘ', 'ǚ', 'ǜ', 'ü'],
    radicals: ['亻', '氵', '木', '口', '扌', '心', '忄', '日', '月', '女', '火', '灬', '土', '艹', '辶', '讠', '钅', '纟', '目', '禾'],
    punct: ['，', '。', '、', '；', '：', '？', '！', '“', '”', '《', '》', '……'],
  };

  const russianLayout = {
    categories: [
      { id: 'lowercase', name: 'Minuscole (а-я)' },
      { id: 'uppercase', name: 'Maiuscole (А-Я)' },
      { id: 'special', name: 'Lettere Speciali' },
    ],
    lowercase: [
      'а', 'б', 'в', 'г', 'д', 'е', 'ё', 'ж', 'з', 'и', 'й', 
      'к', 'л', 'м', 'н', 'о', 'п', 'р', 'с', 'т', 'у', 'ф', 
      'х', 'ц', 'ч', 'ш', 'щ', 'ъ', 'ы', 'ь', 'э', 'ю', 'я'
    ],
    uppercase: [
      'А', 'Б', 'В', 'Г', 'Д', 'Е', 'Ё', 'Ж', 'З', 'И', 'Й', 
      'К', 'Л', 'М', 'Н', 'О', 'П', 'Р', 'С', 'Т', 'У', 'Ф', 
      'Х', 'Ц', 'Ч', 'Ш', 'Щ', 'Ъ', 'Ы', 'Ь', 'Э', 'Ю', 'Я'
    ],
    special: ['ъ', 'ь', 'ы', 'ё', 'э', 'ю', 'я', 'щ', 'ж', 'ц', 'ч'],
  };

  const getActiveChars = (): string[] => {
    if (language === 'korean') {
      if (activeCategory === 'consonants') return koreanLayout.consonants;
      if (activeCategory === 'vowels') return koreanLayout.vowels;
      if (activeCategory === 'double') return koreanLayout.double;
      return [...koreanLayout.consonants, ...koreanLayout.vowels, ...koreanLayout.double];
    }
    if (language === 'chinese') {
      if (activeCategory === 'tones') return chineseLayout.tones;
      if (activeCategory === 'radicals') return chineseLayout.radicals;
      if (activeCategory === 'punct') return chineseLayout.punct;
      return [...chineseLayout.tones, ...chineseLayout.radicals, ...chineseLayout.punct];
    }
    if (language === 'russian') {
      if (activeCategory === 'uppercase') return russianLayout.uppercase;
      if (activeCategory === 'special') return russianLayout.special;
      return russianLayout.lowercase;
    }
    return [];
  };

  const categories = 
    language === 'korean' ? koreanLayout.categories :
    language === 'chinese' ? chineseLayout.categories :
    russianLayout.categories;

  return (
    <div className="bg-white rounded-xl shadow-xs border border-slate-200 overflow-hidden no-print">
      {/* Header */}
      <div 
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="px-4 py-2.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between cursor-pointer hover:bg-slate-100/80 transition select-none"
      >
        <div className="flex items-center gap-2">
          <Keyboard className="w-4 h-4 text-slate-500" />
          <span className="text-xs font-bold text-slate-700">
            Tastiera & Caratteri Rapidi ({language === 'korean' ? 'Hangeul' : language === 'chinese' ? 'Pinyin / Radicali' : 'Cirilico'})
          </span>
        </div>
        <div className="flex items-center gap-1 text-slate-400 text-xs">
          <span>{isCollapsed ? 'Espandi' : 'Comprimi'}</span>
          {isCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
        </div>
      </div>

      {!isCollapsed && (
        <div className="p-3 space-y-2">
          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-1">
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-2 py-0.5 text-[11px] font-medium rounded-md transition ${
                activeCategory === 'all'
                  ? 'bg-slate-800 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Tutti
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-2 py-0.5 text-[11px] font-medium rounded-md transition ${
                  activeCategory === cat.id
                    ? 'bg-slate-800 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Character Tiles */}
          <div className="grid grid-cols-8 sm:grid-cols-12 md:grid-cols-16 gap-1 max-h-28 overflow-y-auto custom-scrollbar p-1 bg-slate-50 rounded-lg border border-slate-100">
            {getActiveChars().map((char, index) => (
              <button
                key={index}
                onClick={() => onInsertChar(char)}
                className="aspect-square bg-white border border-slate-200 hover:border-rose-400 hover:bg-rose-50 text-slate-800 font-semibold text-sm rounded shadow-2xs hover:scale-105 active:scale-95 transition flex items-center justify-center font-korean"
                title={`Inserisci: ${char}`}
              >
                {char}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
