
export interface OlfactoryNote {
  name: string;
}

export interface Accord {
  name: string;
  color: string; // Hex code
  percentage: number; // 0-100
}

export interface Inspiration {
  name: string;
  similarity: number; // 0-100
}

export interface Suggestion {
  name: string;
  brand?: string;
}

export interface PerfumeUsage {
  longevity: string; // e.g., "Alta (8h+)"
  projection: string; // e.g., "Moderada"
  gender: 'Masculino' | 'Feminino' | 'Compartilhável';
  agreeability: 'Fácil' | 'Intermediário' | 'Difícil' | 'Exótico';
  bestSeason: string;
  occasions: string[];
  skinChemistry?: string; // New: Interaction with skin
  hotWeatherPerformance?: string; // New: How it behaves in heat
}

export interface PerfumeSuggestionGroup {
  arab: Suggestion[];
  nicheImport: Suggestion[];
  national: Suggestion[]; // Brazilian perfumes
}

export interface Perfume {
  id: string;
  name: string;
  brand: string;
  year: string;
  image: string;
  vibe: string; // Short tag like "Doce", "Poder"
  description: string; // The "Análise do Perfumista"
  accords: Accord[];
  pyramid: {
    top: string[];
    heart: string[];
    base: string[];
  };
  usage: PerfumeUsage;
  inspirations: Inspiration[]; // Top 3 inspirations
  suggestions: PerfumeSuggestionGroup;
  rating: number; // 0-5
  userRatingsCount: number;
  
  // Commercial Fields
  price?: number;
  stock?: number;
  whatsapp?: string; // Contact number for this item
  
  // Status Flags
  isPromotion?: boolean;
  isLaunch?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'admin' | 'user';
}

// New Types for Chatbot
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: Date;
  isThinking?: boolean;
}
