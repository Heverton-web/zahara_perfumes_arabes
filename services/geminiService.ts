
import { GoogleGenAI, Type, HarmCategory, HarmBlockThreshold } from "@google/genai";
import { SYSTEM_INSTRUCTION_AL_MUSK } from '../constants';
import { Perfume } from '../types';

// Initialize Gemini Client
const apiKey = process.env.API_KEY || ""; 
const ai = new GoogleGenAI({ apiKey });

// Define the JSON schema for the perfume object to ensure strict output
const perfumeSchema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    brand: { type: Type.STRING },
    year: { type: Type.STRING },
    image: { type: Type.STRING, description: "URL da imagem em ALTA RESOLUÇÃO. Priorize PNG com fundo transparente ou fundo branco sólido." },
    vibe: { type: Type.STRING, description: "Uma palavra curta definindo a vibe, ex: 'Poder', 'Doce', 'Fresco'" },
    description: { type: Type.STRING, description: "Análise do perfumista (3-4 linhas)" },
    accords: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          color: { type: Type.STRING, description: "Hex code color matching the accord vibe" },
          percentage: { type: Type.NUMBER, description: "0 to 100" }
        },
        required: ["name", "color", "percentage"]
      }
    },
    pyramid: {
      type: Type.OBJECT,
      properties: {
        top: { type: Type.ARRAY, items: { type: Type.STRING } },
        heart: { type: Type.ARRAY, items: { type: Type.STRING } },
        base: { type: Type.ARRAY, items: { type: Type.STRING } }
      },
      required: ["top", "heart", "base"]
    },
    usage: {
      type: Type.OBJECT,
      properties: {
        longevity: { type: Type.STRING },
        projection: { type: Type.STRING },
        gender: { type: Type.STRING, enum: ["Masculino", "Feminino", "Compartilhável"] },
        agreeability: { type: Type.STRING, enum: ["Fácil", "Intermediário", "Difícil", "Exótico"] },
        bestSeason: { type: Type.STRING },
        occasions: { type: Type.ARRAY, items: { type: Type.STRING } },
        skinChemistry: { type: Type.STRING, description: "Como reage na pele (química, evolução, tipo de pele ideal)" },
        hotWeatherPerformance: { type: Type.STRING, description: "Comportamento em calor intenso (30°C+)" }
      },
      required: ["longevity", "projection", "gender", "agreeability", "bestSeason", "occasions", "skinChemistry", "hotWeatherPerformance"]
    },
    inspirations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          similarity: { type: Type.NUMBER }
        },
        required: ["name", "similarity"]
      }
    },
    suggestions: {
      type: Type.OBJECT,
      properties: {
        arab: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { name: { type: Type.STRING } } } },
        nicheImport: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { name: { type: Type.STRING } } } },
        national: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { name: { type: Type.STRING } } } }
      },
      required: ["arab", "nicheImport", "national"]
    }
  },
  required: ["name", "brand", "year", "image", "vibe", "description", "accords", "pyramid", "usage", "inspirations", "suggestions"]
};

export const generatePerfumeData = async (perfumeName: string): Promise<Partial<Perfume>> => {
  try {
    if (!apiKey) {
      throw new Error("API Key configuration missing. Please check .env or Vercel settings.");
    }

    const model = "gemini-3-flash-preview"; 
    
    const isUrl = perfumeName.trim().startsWith('http');
    
    let promptText = `Gere a ficha técnica completa para o perfume: "${perfumeName}".`;
    
    if (isUrl) {
      promptText = `O usuário forneceu este link: "${perfumeName}". 
      1. Use a Busca do Google para acessar as informações.
      2. Identifique Nome, Marca, Ano e Pirâmide Olfativa.
      3. CRÍTICO - IMAGEM:
         - Busque preferencialmente imagens em PNG com fundo transparente ou fundo branco limpo.
         - Se o link for do Fragrantica, tente encontrar a imagem principal "375x500" (ex: fimgs.net/mdimg/perfume/375x500.xxxxx.jpg).
         - Evite imagens com marcas d'água ou cenários complexos.
         - EVITE URLs contendo "thumbs", "t.jpg", ou "sq.jpg".
      `;
    } else {
      promptText += ` Encontre uma URL válida e pública do frasco em ALTA RESOLUÇÃO (priorize PNG fundo transparente ou fundo branco studio).`;
    }

    const safetySettings = [
      { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
      { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
      { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_NONE },
      { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE },
    ];

    const response = await ai.models.generateContent({
      model: model,
      contents: [
        {
          role: "user",
          parts: [{ text: promptText }]
        }
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_AL_MUSK,
        responseMimeType: "application/json",
        responseSchema: perfumeSchema,
        temperature: 0.5,
        tools: [{ googleSearch: {} }],
        safetySettings: safetySettings,
      }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("A IA não retornou dados. Tente novamente.");

    let data;
    try {
        data = JSON.parse(jsonText);
    } catch (parseError) {
        console.error("Failed to parse AI response:", jsonText);
        throw new Error("A IA retornou um formato inválido.");
    }
    
    // Fallback logic for high-res images if AI returned a thumb
    let finalImage = data.image;
    if (finalImage && typeof finalImage === 'string') {
        if (finalImage.includes('thumbs') || finalImage.includes('_thmb')) {
            // Try to guess the high-res URL structure for Fragrantica
            finalImage = finalImage.replace('perfume-thumbs', 'perfume').replace('_thmb', '');
        }
    }

    return {
      ...data,
      image: finalImage && finalImage.startsWith('http') ? finalImage : "https://placehold.co/400x600/f3f4f6/9ca3af?text=No+Image", 
      id: crypto.randomUUID(),
      rating: 0,
      userRatingsCount: 0
    };

  } catch (error: any) {
    console.error("Error generating perfume data:", error);
    throw new Error(error.message || "Falha ao gerar dados.");
  }
};

// --- CHAT BOT FUNCTIONALITY ---

export const sendChatMessage = async (
  message: string, 
  catalogContext: Perfume[]
): Promise<string> => {
  try {
    if (!apiKey) throw new Error("API Key missing");

    // Simplify catalog to reduce token usage
    const catalogSummary = catalogContext.map(p => 
      `- ${p.name} (${p.brand}): ${p.vibe}, Notas: ${p.pyramid.top.join(', ')} / ${p.pyramid.heart.join(', ')}. Gênero: ${p.usage.gender}. R$${p.price}`
    ).join('\n');

    const prompt = `
      Você é o Al-Musk, sommelier virtual da Zahara Parfums.
      
      CONTEXTO DO ESTOQUE ATUAL:
      ${catalogSummary}
      
      PERGUNTA DO CLIENTE:
      "${message}"
      
      INSTRUÇÕES:
      1. Recomende APENAS perfumes que estão na lista acima.
      2. Seja elegante, curto e persuasivo. Use emojis.
      3. Se o cliente pedir algo que não tem, sugira o mais próximo da lista.
      4. Não invente preços ou produtos.
      5. Finalize convidando a clicar no perfume para ver detalhes.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        temperature: 0.7,
      }
    });

    return response.text || "Desculpe, estou recalculando minhas essências. Pode repetir?";

  } catch (error) {
    console.error("Chat error:", error);
    return "Minhas anotações olfativas estão temporariamente indisponíveis. Tente novamente em instantes.";
  }
};
