import { SampleDocument } from '../types';

export const SAMPLE_DOCUMENTS: SampleDocument[] = [
  {
    id: 'korean-sample-1',
    title: '어린 왕자 (Il Piccolo Principe - Coreano)',
    subtitle: 'Capitolo 1 & Esercizi di Calligrafia Wongonji',
    language: 'korean',
    category: 'Letteratura & Traduzioni',
    defaultGridType: 'wongonji-10x10',
    themeColor: 'rose',
    pdfDescription: 'Testo classico per la pratica della composizione coreana e punteggiatura su foglio Wongonji.',
    textContent: [
      '여섯 살 적에 나는 원시림에 대한 책에서 멋진 그림 하나를 보았다.',
      '그것은 보아 구렁이가 맹수를 집어삼키는 그림이었다.',
      '가장 중요한 것은 눈에 보이지 않아. 오직 마음으로 보아야만 분명하게 볼 수 있어.',
      '네가 오후 네 시에 온다면 나는 세 시부터 행복해지기 시작할 거야.'
    ],
    pages: [
      {
        pageNumber: 1,
        title: '어린 왕자 - Capitolo 1',
        text: '여섯 살 적에 나는 한 번은 원시림에 대한 책에서 멋진 그림 하나를 보았다. 그것은 보아 구렁이가 맹수를 집어삼키는 그림이었다. 책에는 이렇게 쓰여 있었다. "보아 구렁이는 먹이를 씹지도 않고 통째로 삼킨다."',
        translation: 'A sei anni ho visto una magnifica immagine in un libro sulle foreste vergini. Rappresentava un serpente boa che inghiottiva una fiera...',
        notes: 'Regola Wongonji: lascia una casella vuota all\'inizio di ogni nuovo paragrafo. I segni di punteggiatura occupano una casella.'
      },
      {
        pageNumber: 2,
        title: '어린 왕자 - La Volpe e il Segreto',
        text: '가장 중요한 것은 눈에 보이지 않아. 오직 마음으로 보아야만 분명하게 볼 수 있어. 네 장미꽃이 그토록 소중하게 된 것은 네가 그 장미꽃을 위해 바친 시간 때문이야.',
        translation: 'L\'essenziale è invisibile agli occhi. Si vede bene solo con il cuore. È il tempo che hai perduto per la tua rosa che ha reso la tua rosa così importante.',
        notes: 'Pratica l\'allineamento delle sillabe e la corretta spaziatura tra le parole (띄어쓰기).'
      }
    ]
  },
  {
    id: 'korean-sample-2',
    title: '한국어 기초 회화 (Dialoghi Coreani Base)',
    subtitle: 'Frasi quotidiane e vocabolario Hangeul',
    language: 'korean',
    category: 'Conversazione & Grammatica',
    defaultGridType: 'wongonji-10x10',
    themeColor: 'rose',
    pdfDescription: 'Dialoghi per principianti ed espressioni utili da trascrivere nel quaderno.',
    textContent: [
      '안녕하세요! 만나서 반갑습니다.',
      '오늘 날씨가 정말 좋습니다.',
      '한국어를 배우는 것은 아주 재미있습니다.',
      '감사합니다. 좋은 하루 되세요!'
    ],
    pages: [
      {
        pageNumber: 1,
        title: 'Saluti & Presentazioni',
        text: '안녕하세요! 저는 한국어를 공부하는 학생입니다. 만나서 반갑습니다. 오늘 서울의 날씨는 매우 맑고 따뜻합니다. 한국 문화와 언어에 관심이 많습니다.',
        translation: 'Buongiorno! Sono uno studente che studia coreano. Piacere di conoscerti. Oggi il tempo a Seoul è molto sereno e mite.',
        notes: 'Esercitati sulle consonanti doppie (ㄲ, ㄸ, ㅃ, ㅆ, ㅉ).'
      }
    ]
  },
  {
    id: 'chinese-sample-1',
    title: '静夜思 - 李白 (Pensieri nella Notte Silenziosa)',
    subtitle: 'Poesia Dinastia Tang & Caratteri Tianzige / Mizige',
    language: 'chinese',
    category: 'Poesia Classica & HSK',
    defaultGridType: 'mizige',
    themeColor: 'emerald',
    pdfDescription: 'Una delle poesie cinesi più celebri per lo studio della calligrafia nei riquadri a stella (米字格) e croce (田字格).',
    textContent: [
      '床前明月光，疑是地上霜。',
      '举头望明月，低头思故乡。',
      '春眠不觉晓，处处闻啼鸟。',
      '夜来风雨声，花落知多少。'
    ],
    pages: [
      {
        pageNumber: 1,
        title: '静夜思 (Jìng Yè Sī) - 李白 (Li Bai)',
        text: '床前明月光 疑是地上霜 举头望明月 低头思故乡',
        translation: 'Davanti al letto il chiarore della luna, sembra brina sulla terra. Sollevo il capo e guardo la luna luminosa, abbasso il capo e penso al mio paese natale.',
        notes: 'Pinyin: Chuáng qián míng yuè guāng, yí shì dì shàng shuāng. Jǔ tóu wàng míng yuè, dī tóu sī gù xiāng. Rispetta la simmetria centrale nel Mizige.'
      },
      {
        pageNumber: 2,
        title: '春晓 (Chūn Xiǎo) - 孟浩然 (Meng Haoran)',
        text: '春眠不觉晓 处处闻啼鸟 夜来风雨声 花落知多少',
        translation: 'Nel sonno di primavera non sento l\'aurora, ovunque cinguettano gli uccelli. Nella notte il rumore di vento e pioggia, chissà quanti fiori saranno caduti.',
        notes: 'Concentrati sull\'ordine dei tratti: dall\'alto in basso, da sinistra a destra.'
      }
    ]
  },
  {
    id: 'chinese-sample-2',
    title: 'HSK 1-3 Frasi Utili & Proverbi Cinesi',
    subtitle: 'Pratica Tianzige con Pinyin',
    language: 'chinese',
    category: 'HSK Vocabolario',
    defaultGridType: 'tianzige',
    themeColor: 'emerald',
    pdfDescription: 'Proverbi e frasi standard per l\'apprendimento dei radicali e proporzioni dei caratteri.',
    textContent: [
      '千里之行，始于足下。',
      '学而时习之，不亦说乎？',
      '熟能生巧，持之以恒。',
      '水滴石穿，绳锯木断。'
    ],
    pages: [
      {
        pageNumber: 1,
        title: 'Proverbi Cinesi Famosi (成语)',
        text: '千里之行 始于足下 学而时习之 不亦说乎 熟能生巧 持之以恒',
        translation: 'Un viaggio di mille miglia comincia con un solo passo (Laozi). Imparare e ripassare spesso non è forse un piacere? (Confucio).',
        notes: 'Ogni carattere deve occupare l\'80% dello spazio interno del quadretto Tianzige.'
      }
    ]
  },
  {
    id: 'russian-sample-1',
    title: 'Александр Пушкин - Я вас любил (Lirica Russa)',
    subtitle: 'Calligrafia Propisi (Прописи) e Corsivo Russo',
    language: 'russian',
    category: 'Letteratura Russa',
    defaultGridType: 'propisi-slant',
    themeColor: 'indigo',
    pdfDescription: 'Capolavoro della poesia russa, perfetto per esercitare il corsivo inclinato a 65° con le linee guida ascensionali e discensionali.',
    textContent: [
      'Я вас любил: любовь еще, быть может,',
      'В душе моей угасла не совсем;',
      'Но пусть она вас больше не тревожит;',
      'Я не хочу печалить вас ничем.',
      'Я вас любил безмолвно, безнадежно,',
      'То робостью, то ревностью томим;',
      'Я вас любил так искренно, так нежно,',
      'Как дай вам Бог любимой быть другим.'
    ],
    pages: [
      {
        pageNumber: 1,
        title: 'Я вас любил... (A.S. Puškin)',
        text: 'Я вас любил: любовь еще, быть может, в душе моей угасла не совсем; но пусть она вас больше не тревожит; я не хочу печалить вас ничем.',
        translation: 'Vi ho amato: forse l\'amore ancora nella mia anima non si è del tutto spento; ma che esso non vi turbi più; non voglio addolorarvi con nulla.',
        notes: 'Mantieni l\'inclinazione a 65° guidata dalle linee diagonali (косая линейка). Attenzione ai raccordi tra lettere (в, л, м, я).'
      },
      {
        pageNumber: 2,
        title: 'У лукоморья дуб зелёный (Prologo Ruslan e Ljudmila)',
        text: 'У лукоморья дуб зелёный; златая цепь на дубе том: и днём и ночью кот учёный всё ходит по цепи кругом;',
        translation: 'Alla curva della marina c\'è una verde quercia; una catena d\'oro su quella quercia: e giorno e notte il gatto sapiente cammina sempre in cerchio sulla catena;',
        notes: 'Esercita le lettere con tratti discendenti lunghi come д, р, у, щ, ц.'
      }
    ]
  },
  {
    id: 'russian-sample-2',
    title: 'Русский Алфавит и Скороговорки (Alfabeto e Scioglilingua)',
    subtitle: 'Pratica delle lettere maiuscole e minuscole',
    language: 'russian',
    category: 'Calligrafia di Base',
    defaultGridType: 'propisi-slant',
    themeColor: 'indigo',
    pdfDescription: 'Pangrammi russi (frasi contenenti tutte le lettere dell\'alfabeto cirillico) per perfezionare la scrittura.',
    textContent: [
      'Съешь же ещё этих мягких французских булок, да выпей чаю.',
      'В чащах юга жил-был цитрус? Да, но фальшивый экземпляр!',
      'Широкая электрификация южных губерний даст мощный толчок подъёму сельского хозяйства.'
    ],
    pages: [
      {
        pageNumber: 1,
        title: 'Pangramma Russo & Frasi di Esercizio',
        text: 'Съешь же ещё этих мягких французских булок, да выпей чаю. В чащах юга жил-был цитрус? Да, но фальшивый экземпляр!',
        translation: 'Mangia ancora questi soffici panini francesi, e bevi del tè. Nei boschi del sud viveva un agrume? Sì, ma un esemplare finto!',
        notes: 'Ottimo per testare tutte le 33 lettere dell\'alfabeto cirillico incluse ъ, ь, ы, ё, щ, ц, э, ю, я.'
      }
    ]
  }
];
