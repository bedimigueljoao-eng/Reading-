import { CEFRLevel, LevelInfo } from "../types/learning";

export const LEVEL_ORDER: CEFRLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

const ASSET_BASE = (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL || "/";

export const LEVELS_META: Record<CEFRLevel, LevelInfo> = {
  A1: {
    code: "A1",
    name: "Iniciante",
    subtitle: "Fundamentos do Cotidiano",
    description:
      "50 histórias essenciais sobre rotina, família, café, compras, cidade e trabalho usando Present Simple, Past Simple inicial e vocabulário de alta frequência.",
    targetStories: 50,
    skillsSummary: [
      "Present Simple e Continuous em contexto real",
      "Artigos, preposições (in/on/at) e perguntas diretas",
      "Pronúncia clara de vogais curtas vs. longas",
    ],
    coverImage: `${ASSET_BASE}src/assets/images/module_everyday_cafe_1796746293786.jpg`,
  },
  A2: {
    code: "A2",
    name: "Básico",
    subtitle: "Experiências & Planos",
    description:
      "Narrativas práticas sobre viagens, saúde, trabalho e encontros sociais com foco em passado, futuro (going to / will) e conectores naturais.",
    targetStories: 25,
    skillsSummary: [
      "Past Simple regular/irregular e expressões de tempo",
      "Comparativos, superlativos e verbos modais (can, should, must)",
      "Ligação de palavras na fala rápida (connected speech)",
    ],
    coverImage: `${ASSET_BASE}src/assets/images/module_city_journey_1796746294360.jpg`,
  },
  B1: {
    code: "B1",
    name: "Intermediário",
    subtitle: "Autonomia & Narrativas",
    description:
      "Histórias de carreira, decisões pessoais e mistérios leves que consolidam Present Perfect, condicionais e phrasal verbs indispensáveis.",
    targetStories: 15,
    skillsSummary: [
      "Present Perfect vs. Past Simple sem confusão",
      "First & Second Conditionals e voz passiva natural",
      "Entonação de perguntas e ênfase expressiva",
    ],
    coverImage: `${ASSET_BASE}src/assets/images/module_city_journey_1796746294360.jpg`,
  },
  B2: {
    code: "B2",
    name: "Intermediário Superior",
    subtitle: "Precisão & Argumentação",
    description:
      "Crônicas urbanas, ciência e dilemas modernos com estruturas complexas, discursos indiretos e estilo escrito sofisticado.",
    targetStories: 12,
    skillsSummary: [
      "Mixed Conditionals, modais no passado e cláusulas relativas",
      "Coesão textual avançada e registro formal vs. neutro",
      "Redução silábica e ritmo natural de nativos",
    ],
    coverImage: `${ASSET_BASE}src/assets/images/module_library_mastery_1796746294795.jpg`,
  },
  C1: {
    code: "C1",
    name: "Avançado",
    subtitle: "Nuance & Fluência",
    description:
      "Ensaios narrativos sobre psicologia, arquitetura e cultura global explorando inversões, subjuntivo e colocações de alto nível.",
    targetStories: 10,
    skillsSummary: [
      "Inversões enfáticas (Not only, Seldom, Had I known)",
      "Colocações idiomáticas e precisão lexical",
      "Cadência retórica e modulação vocal",
    ],
    coverImage: `${ASSET_BASE}src/assets/images/module_library_mastery_1796746294795.jpg`,
  },
  C2: {
    code: "C2",
    name: "Domínio Pleno",
    subtitle: "Estilo Literário & Retórica",
    description:
      "Contos literários e crônicas reflexivas com metáforas sutis, sintaxe elegante e domínio completo de registro e prosódia.",
    targetStories: 10,
    skillsSummary: [
      "Prosa refinada, paralelismo e cláusulas participiais",
      "Distinção sutil entre sinônimos de registro elevado",
      "Leitura expressiva com ritmo e pausas literárias",
    ],
    coverImage: `${ASSET_BASE}src/assets/images/hero_reading_atelier_1796746294983.jpg`,
  },
};

export interface PlacementQuestion {
  id: string;
  level: CEFRLevel;
  prompt: string;
  options: string[];
  correctIndex: number;
}

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: "pq1",
    level: "A1",
    prompt: "Complete: 'She ___ coffee every morning before work.'",
    options: ["drink", "drinks", "is drink", "drinking"],
    correctIndex: 1,
  },
  {
    id: "pq2",
    level: "A2",
    prompt: "Choose the natural sentence: 'Yesterday I ___ my keys on the bus.'",
    options: ["lose", "losed", "lost", "have lose"],
    correctIndex: 2,
  },
  {
    id: "pq3",
    level: "B1",
    prompt: "Complete: 'I ___ in London for three years, and I still love it.'",
    options: ["live", "am living", "have lived", "was living"],
    correctIndex: 2,
  },
  {
    id: "pq4",
    level: "B2",
    prompt: "Complete: 'If she had left earlier, she ___ the train.'",
    options: ["would catch", "would have caught", "caught", "will catch"],
    correctIndex: 1,
  },
  {
    id: "pq5",
    level: "C1",
    prompt: "Choose the correct inversion: 'Not only ___ the report, but he also presented it.'",
    options: ["he wrote", "wrote he", "did he write", "had written he"],
    correctIndex: 2,
  },
  {
    id: "pq6",
    level: "C2",
    prompt: "Select the most precise collocation: 'Her argument was ___ by decades of empirical research.'",
    options: ["bolstered", "enlarged", "lifted", "assisted"],
    correctIndex: 0,
  },
];
