export interface PhonemeCard {
  symbol: string;
  name: string;
  difficultyNote: string;
  howToArticulate: string;
  examples: { word: string; ipa: string; pt: string }[];
  contrastPair: { left: string; right: string; tip: string };
}

export const PHONEME_GUIDE: PhonemeCard[] = [
  {
    symbol: "/θ/",
    name: "TH Surdo (Voiceless Dental Fricative)",
    difficultyNote: "Não existe em português; muitos alunos trocam por /t/, /s/ ou /f/.",
    howToArticulate:
      "Coloque a ponta da língua suavemente entre os dentes superiores e inferiores e sopre ar sem vibrar as cordas vocais.",
    examples: [
      { word: "think", ipa: "/θɪŋk/", pt: "pensar" },
      { word: "three", ipa: "/θriː/", pt: "três" },
      { word: "health", ipa: "/helθ/", pt: "saúde" },
    ],
    contrastPair: {
      left: "think (/θɪŋk/)",
      right: "sink (/sɪŋk/)",
      tip: "Em 'think', a língua toca os dentes; em 'sink', fica atrás dos dentes.",
    },
  },
  {
    symbol: "/ð/",
    name: "TH Sonoro (Voiced Dental Fricative)",
    difficultyNote: "Costuma ser confundido com /d/ ou /z/.",
    howToArticulate:
      "Mesma posição de língua entre os dentes, mas agora faça a garganta vibrar (como num 'z' suave).",
    examples: [
      { word: "this", ipa: "/ðɪs/", pt: "este / isto" },
      { word: "mother", ipa: "/ˈmʌðər/", pt: "mãe" },
      { word: "breathe", ipa: "/briːð/", pt: "respirar" },
    ],
    contrastPair: {
      left: "they (/ðeɪ/)",
      right: "day (/deɪ/)",
      tip: "Evite bater a língua no céu da boca; deixe o ar passar com vibração.",
    },
  },
  {
    symbol: "/ɪ/ vs /iː/",
    name: "Vogal Curta Relaxada vs. Longa Tensa",
    difficultyNote: "Em português só temos o /i/ tenso; confundir as duas muda o significado.",
    howToArticulate:
      "Para /ɪ/ (ship), relaxe os lábios e abra ligeiramente a boca como um meio-caminho entre 'i' e 'ê'. Para /iː/ (sheep), estique o sorriso e prolongue.",
    examples: [
      { word: "live", ipa: "/lɪv/", pt: "viver" },
      { word: "leave", ipa: "/liːv/", pt: "partir / deixar" },
      { word: "sit", ipa: "/sɪt/", pt: "sentar" },
    ],
    contrastPair: {
      left: "ship (/ʃɪp/)",
      right: "sheep (/ʃiːp/)",
      tip: "Duração e tensão muscular diferenciam 'navio' de 'ovelha'.",
    },
  },
  {
    symbol: "/æ/",
    name: "A Aberto Frontal (Near-Open Front)",
    difficultyNote: "Diferente do 'é' e do 'á' do português.",
    howToArticulate:
      "Abra a boca verticalmente como para dizer 'á', mas mantenha a língua na frente como se fosse dizer 'é'.",
    examples: [
      { word: "cat", ipa: "/kæt/", pt: "gato" },
      { word: "happy", ipa: "/ˈhæpi/", pt: "feliz" },
      { word: "plan", ipa: "/plæn/", pt: "plano" },
    ],
    contrastPair: {
      left: "bad (/bæd/)",
      right: "bed (/bed/)",
      tip: "Abaixe o queixo em 'bad'; mantenha a mandíbula mais fechada em 'bed'.",
    },
  },
  {
    symbol: "/r/ (🇺🇸)",
    name: "R Retroflexo Inglês",
    difficultyNote: "Nunca tem som de 'rr' (como 'carro') nem de 'r' vibrante.",
    howToArticulate:
      "Enrole suavemente a ponta da língua para trás sem tocar o céu da boca (parecido com o 'r' caipira em 'porta').",
    examples: [
      { word: "red", ipa: "/red/", pt: "vermelho" },
      { word: "river", ipa: "/ˈrɪvər/", pt: "rio" },
      { word: "arrive", ipa: "/əˈraɪv/", pt: "chegar" },
    ],
    contrastPair: {
      left: "red (/red/)",
      right: "head (/hed/)",
      tip: "Não sopre o 'r' inicial com a garganta — o som vem da língua curvada.",
    },
  },
  {
    symbol: "-ed",
    name: "As 3 Pronúncias do Passado (-ed)",
    difficultyNote: "Erro clássico: pronunciar 'worked' com duas sílabas ('wor-ked').",
    howToArticulate:
      "Após sons surdos (p, k, f, s, sh, ch) → /t/ (worked). Após sons sonoros e vogais → /d/ (played). Só vira sílaba extra /ɪd/ após t ou d (wanted, needed).",
    examples: [
      { word: "worked", ipa: "/wɜːrkt/", pt: "trabalhou (som /t/)" },
      { word: "cleaned", ipa: "/kliːnd/", pt: "limpou (som /d/)" },
      { word: "waited", ipa: "/ˈweɪtɪd/", pt: "esperou (som /ɪd/)" },
    ],
    contrastPair: {
      left: "stopped (/stɑːpt/)",
      right: "decided (/dɪˈsaɪdɪd/)",
      tip: "'Stopped' tem 1 sílaba só; 'decided' ganha sílaba extra porque termina em 'd'.",
    },
  },
];

export interface ConnectedSpeechRule {
  title: string;
  pattern: string;
  written: string;
  spoken: string;
  explanation: string;
}

export const CONNECTED_SPEECH_RULES: ConnectedSpeechRule[] = [
  {
    title: "Catenation (Consoante + Vogal)",
    pattern: "C + V → ligação contínua",
    written: "turn it off / wake up early",
    spoken: "tur-ni-toff / way-kup-early",
    explanation:
      "Quando uma palavra termina em consoante e a seguinte começa com vogal, o falante nativo junta as duas sem pausa.",
  },
  {
    title: "Flap T (Inglês Americano)",
    pattern: "vogal + t + vogal → som de 'r' rápido",
    written: "water / better / a lot of",
    spoken: "wa-der / be-der / a lo-dov",
    explanation:
      "Entre vogais (quando a sílaba seguinte não é tônica), o 't' soa como o 'r' leve de 'arara' em português.",
  },
  {
    title: "Weak Forms (Vogais Reduzidas Schwa /ə/)",
    pattern: "palavras gramaticais encurtam",
    written: "for you / a cup of tea / I can go",
    spoken: "fər you / ə cup əv tea / I kən go",
    explanation:
      "Preposições e auxiliares átonos (to, for, of, and, can) perdem a força e viram um som neutro curtinho (/ə/).",
  },
  {
    title: "Elision (Consoante que desaparece)",
    pattern: "t/d entre consoantes cai",
    written: "next week / last night / friendship",
    spoken: "neks week / las night / frien-ship",
    explanation:
      "Em ritmo natural, o /t/ ou /d/ no meio de três consoantes costuma ser omitido para manter a fluidez.",
  },
];

export interface WritingRule {
  category: string;
  title: string;
  badExample: string;
  goodExample: string;
  explanation: string;
}

export const WRITING_MASTERY_RULES: WritingRule[] = [
  {
    category: "Falsos Cognatos & Interferência",
    title: "Ter idade, fome, sede ou razão",
    badExample: "I have 25 years and I have hunger.",
    goodExample: "I am 25 years old and I am hungry.",
    explanation:
      "Em inglês usa-se o verbo 'to be' (estar/ser) para idade, fome (hungry), sede (thirsty), sono (sleepy) e razão (right).",
  },
  {
    category: "Falsos Cognatos & Interferência",
    title: "Actually vs. Currently",
    badExample: "Actually I live in Lisbon. (querendo dizer 'atualmente')",
    goodExample: "Currently I live in Lisbon. / Actually, I prefer tea.",
    explanation:
      "'Actually' significa 'na verdade / de fato'. Para dizer 'atualmente', use 'currently' ou 'nowadays'.",
  },
  {
    category: "Falsos Cognatos & Interferência",
    title: "Make vs. Do",
    badExample: "I need to make my homework and do a cake.",
    goodExample: "I need to do my homework and make a cake.",
    explanation:
      "Use 'do' para tarefas, rotinas e atividades (do homework, do business, do exercise) e 'make' para criar, construir ou produzir (make a cake, make a decision, make a mistake).",
  },
  {
    category: "Preposições de Tempo & Lugar",
    title: "Triângulo IN · ON · AT",
    badExample: "The meeting is in Monday on 9 AM.",
    goodExample: "The meeting is on Monday at 9 AM in October.",
    explanation:
      "IN = períodos longos e espaços fechados (meses, anos, cidades). ON = dias e datas, superfícies (on Monday, on the table). AT = horários exatos e pontos específicos (at 9 AM, at the station).",
  },
  {
    category: "Ordem & Clareza",
    title: "Sujeito Obrigatório (Nunca oculto)",
    badExample: "Is raining today. / Is very good to study.",
    goodExample: "It is raining today. / It is very good to study.",
    explanation:
      "Diferente do português, frases declarativas em inglês exigem sempre um sujeito explícito. Use 'it' para clima, tempo e construções impessoais.",
  },
  {
    category: "Pontuação & Estilo",
    title: "Vírgula antes de Conectores & Oxford Comma",
    badExample: "I arrived early, however the door was locked.",
    goodExample: "I arrived early; however, the door was locked.",
    explanation:
      "Não ligue duas orações completas apenas com vírgula antes de 'however' ou 'therefore' (comma splice). Use ponto, ponto e vírgula, ou conjunção (but, so).",
  },
];

export interface LinkingWordGroup {
  purpose: string;
  basic: string[];
  intermediate: string[];
  advanced: string[];
}

export const LINKING_WORDS_TABLE: LinkingWordGroup[] = [
  {
    purpose: "Adição",
    basic: ["and", "also", "too"],
    intermediate: ["in addition", "besides", "as well as"],
    advanced: ["furthermore", "moreover", "not only ... but also"],
  },
  {
    purpose: "Contraste",
    basic: ["but", "or"],
    intermediate: ["however", "although", "even though"],
    advanced: ["nevertheless", "notwithstanding", "whereas", "albeit"],
  },
  {
    purpose: "Causa & Efeito",
    basic: ["because", "so"],
    intermediate: ["since", "therefore", "as a result"],
    advanced: ["consequently", "owing to", "hence", "thereby"],
  },
  {
    purpose: "Sequência & Tempo",
    basic: ["first", "then", "after that"],
    intermediate: ["meanwhile", "eventually", "at first"],
    advanced: ["subsequently", "in the interim", "ultimately"],
  },
  {
    purpose: "Exemplificação",
    basic: ["like", "for example"],
    intermediate: ["such as", "for instance"],
    advanced: ["namely", "to illustrate", "as evidenced by"],
  },
];
