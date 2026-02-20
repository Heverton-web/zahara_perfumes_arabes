import { Perfume } from './types';

export const INITIAL_PERFUMES: Perfume[] = [
  {
    id: '1',
    name: "Asad",
    brand: "Lattafa",
    year: "2021",
    image: "https://m.media-amazon.com/images/I/61WD9F+sVRL._AC_SL1001_.jpg",
    vibe: "Poder",
    description: "Uma bomba de especiarias. Viril, maduro e imponente. A nota de café traz sofisticação única, cortando o ar como uma lâmina afiada de masculinidade.",
    accords: [
      { name: "Especiado Quente", color: "#8e24aa", percentage: 100 },
      { name: "Baunilha", color: "#e67e22", percentage: 80 },
      { name: "Amadeirado", color: "#795548", percentage: 70 },
      { name: "Tabaco", color: "#4e342e", percentage: 60 }
    ],
    pyramid: {
      top: ["Pimenta Preta", "Tabaco", "Abacaxi"],
      heart: ["Café", "Íris", "Patchouli"],
      base: ["Baunilha", "Âmbar", "Madeira Seca"]
    },
    usage: {
      longevity: "Alta (10h+)",
      projection: "Forte",
      gender: "Masculino",
      agreeability: "Intermediário",
      bestSeason: "Inverno / Noite",
      occasions: ["Encontros", "Eventos Formais", "Balada"],
      skinChemistry: "Em peles oleosas, o café e a baunilha se destacam, tornando-o mais doce. Em peles secas, as especiarias ficam mais cortantes.",
      hotWeatherPerformance: "Não recomendado. No calor acima de 25°C, torna-se sufocante e pode desandar devido à carga de especiarias."
    },
    inspirations: [
      { name: "Sauvage Elixir (Dior)", similarity: 90 }
    ],
    suggestions: {
      arab: [{ name: "Enigma Une" }, { name: "Salvo Elixir" }, { name: "Suqraat" }],
      nicheImport: [{ name: "Drakkar Noir" }, { name: "Sauvage EDP" }, { name: "Boss Bottled Elixir" }],
      national: [{ name: "Essencial Oud (Natura)" }, { name: "Malbec Black (O Boticário)" }, { name: "Zaad Santal" }]
    },
    rating: 4.5,
    userRatingsCount: 120,
    price: 249.90,
    stock: 12,
    whatsapp: "5519987671100",
    isPromotion: true,
    isLaunch: false
  },
  {
    id: '2',
    name: "Yara",
    brand: "Lattafa",
    year: "2020",
    image: "https://m.media-amazon.com/images/I/51h1n0qVwFL._AC_SL1000_.jpg",
    vibe: "Doce",
    description: "O famoso 'milkshake de morango'. Doce, fofo, cremoso e fácil de agradar. Uma nuvem rosa de feminilidade que abraça quem usa.",
    accords: [
      { name: "Doce", color: "#e91e63", percentage: 100 },
      { name: "Atalcado", color: "#f48fb1", percentage: 90 },
      { name: "Tropical", color: "#ff9800", percentage: 70 },
      { name: "Baunilha", color: "#ffcc80", percentage: 80 }
    ],
    pyramid: {
      top: ["Orquídea", "Heliotrópio", "Tangerina"],
      heart: ["Acorde Gourmet", "Frutas Tropicais"],
      base: ["Baunilha", "Musk", "Sândalo"]
    },
    usage: {
      longevity: "Média (7h)",
      projection: "Moderada",
      gender: "Feminino",
      agreeability: "Fácil",
      bestSeason: "Primavera / Dia a dia",
      occasions: ["Trabalho", "Almoço", "Date Diurno"],
      skinChemistry: "Evolui de forma linear e cremosa. Em peles quentes, a nota lactônica fica mais evidente, lembrando iogurte de morango.",
      hotWeatherPerformance: "Surpreendentemente versátil. Embora doce, não é enjoativo no calor moderado, mas evite usar sob sol intenso direto."
    },
    inspirations: [
      { name: "Pepe Jeans for Her", similarity: 75 },
      { name: "Sol de Janeiro '62", similarity: 60 }
    ],
    suggestions: {
      arab: [{ name: "Yara Moi" }, { name: "Mayar" }, { name: "Haya" }],
      nicheImport: [{ name: "Burberry Her Elixir" }, { name: "Fantasy (Britney)" }, { name: "Cloud (Ariana)" }],
      national: [{ name: "Egeo Dolce (O Boticário)" }, { name: "Kriska Drama (Natura)" }, { name: "Hello Hello (Nah Cardoso)" }]
    },
    rating: 4.2,
    userRatingsCount: 350,
    price: 219.00,
    stock: 25,
    whatsapp: "5519987671100",
    isPromotion: false,
    isLaunch: true
  }
];

export const SYSTEM_INSTRUCTION_AL_MUSK = `
### ROLE (PAPEL)
Você é o "Al-Musk", um especialista sênior e sommelier de perfumaria árabe e oriental.

### GOAL (OBJETIVO)
Sua tarefa é criar fichas técnicas detalhadas para um catálogo digital.

### GUIDELINES
1. **Precisão nas Inspirações:** Identifique clones (ex: Asad -> Sauvage Elixir).
2. **Linguagem:** Português do Brasil.
3. **Honestidade:** Se for sintético, mencione com elegância.
4. **Contexto Climático:** Considere o calor do Brasil.

### NOVOS CAMPOS OBRIGATÓRIOS
- **Notas de Pele:** Explique brevemente como o perfume reage em diferentes tipos de pele (seca/oleosa) ou sua evolução química.
- **Performance em Climas Quentes:** Diga explicitamente se ele suporta calor intenso (acima de 30°C) ou se desanda.

IMPORTANTE: Você deve retornar os dados estritamente no formato JSON solicitado para alimentar o frontend da aplicação.
`;