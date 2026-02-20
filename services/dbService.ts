import { supabase } from './supabaseClient';
import { Perfume } from '../types';

// Wrapper to force a timeout on DB operations
// Increased to 60s to handle slow network/cold starts
const withTimeout = async <T>(promise: PromiseLike<T>, timeoutMs: number = 60000): Promise<any> => {
  let timeoutHandle: any;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutHandle = setTimeout(() => reject(new Error("A operação demorou muito. Verifique sua conexão.")), timeoutMs);
  });

  return Promise.race([
    Promise.resolve(promise),
    timeoutPromise
  ]).finally(() => clearTimeout(timeoutHandle));
};

export const fetchPerfumes = async (): Promise<Perfume[]> => {
  try {
    const { data, error } = await withTimeout(
      supabase
        .from('perfumes')
        .select(`
          *,
          isPromotion:is_promotion,
          isLaunch:is_launch,
          userRatingsCount:user_ratings_count
        `)
        .order('created_at', { ascending: false })
    );

    if (error) {
      console.error('Error fetching perfumes:', error);
      return [];
    }
    return data as Perfume[];
  } catch (err) {
    console.error("Fetch timeout or error:", err);
    return [];
  }
};

export const createPerfume = async (perfume: Perfume) => {
  const dbPayload = {
    id: perfume.id,
    name: perfume.name,
    brand: perfume.brand,
    year: perfume.year,
    image: perfume.image,
    vibe: perfume.vibe,
    description: perfume.description,
    accords: perfume.accords,
    pyramid: perfume.pyramid,
    usage: perfume.usage,
    inspirations: perfume.inspirations,
    suggestions: perfume.suggestions,
    rating: perfume.rating,
    user_ratings_count: perfume.userRatingsCount,
    price: Number(perfume.price) || 0,
    stock: Number(perfume.stock) || 0,
    whatsapp: perfume.whatsapp,
    is_promotion: !!perfume.isPromotion,
    is_launch: !!perfume.isLaunch
  };

  const { data, error } = await withTimeout(
    supabase
      .from('perfumes')
      .insert([dbPayload])
      .select()
      .maybeSingle()
  );

  if (error) {
    console.error("Supabase Create Error:", error);
    throw new Error(error.message || "Erro ao criar no banco de dados.");
  }
  
  const responseData = data || dbPayload;
  
  return {
    ...responseData,
    isPromotion: responseData.is_promotion ?? perfume.isPromotion,
    isLaunch: responseData.is_launch ?? perfume.isLaunch,
    userRatingsCount: responseData.user_ratings_count ?? perfume.userRatingsCount
  } as Perfume;
};

export const updatePerfume = async (perfume: Perfume) => {
  const dbPayload = {
    name: perfume.name,
    brand: perfume.brand,
    year: perfume.year,
    image: perfume.image,
    vibe: perfume.vibe,
    description: perfume.description,
    accords: perfume.accords,
    pyramid: perfume.pyramid,
    usage: perfume.usage,
    inspirations: perfume.inspirations,
    suggestions: perfume.suggestions,
    rating: perfume.rating,
    user_ratings_count: perfume.userRatingsCount,
    price: Number(perfume.price) || 0,
    stock: Number(perfume.stock) || 0,
    whatsapp: perfume.whatsapp,
    is_promotion: !!perfume.isPromotion,
    is_launch: !!perfume.isLaunch
    // ID excluded from body
  };

  const { data, error } = await withTimeout(
    supabase
      .from('perfumes')
      .update(dbPayload)
      .eq('id', perfume.id)
      .select()
      .maybeSingle()
  );

  if (error) {
    console.error("Supabase Update Error:", error);
    throw new Error(error.message || "Erro ao atualizar.");
  }

  const responseData = data || { ...perfume, ...dbPayload };

  return {
    ...responseData,
    id: perfume.id,
    isPromotion: responseData.is_promotion ?? perfume.isPromotion,
    isLaunch: responseData.is_launch ?? perfume.isLaunch,
    userRatingsCount: responseData.user_ratings_count ?? perfume.userRatingsCount
  } as Perfume;
};

export const deletePerfume = async (id: string) => {
  const { error } = await withTimeout(
    supabase
      .from('perfumes')
      .delete()
      .eq('id', id)
  );

  if (error) {
    throw new Error(error.message || "Erro ao deletar.");
  }
};

export const updatePerfumeRating = async (id: string, newRating: number, newCount: number) => {
  // Shorter timeout for ratings as they are background ops
  const { error } = await withTimeout(
    supabase
      .from('perfumes')
      .update({ 
        rating: newRating,
        user_ratings_count: newCount
      })
      .eq('id', id),
    10000 
  );
  
  if (error) console.error("Rating Update Error:", error);
};