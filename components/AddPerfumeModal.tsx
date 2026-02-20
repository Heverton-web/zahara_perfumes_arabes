
import React, { useState, useEffect } from 'react';
import { generatePerfumeData } from '../services/geminiService';
import { Perfume, PerfumeUsage } from '../types';

interface AddPerfumeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (perfume: Perfume) => Promise<void>; 
  initialData?: Perfume | null;
}

const AddPerfumeModal: React.FC<AddPerfumeModalProps> = ({ isOpen, onClose, onAdd, initialData }) => {
  const [perfumeName, setPerfumeName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewData, setPreviewData] = useState<Partial<Perfume> | null>(null);
  const [imageUrl, setImageUrl] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setPreviewData(JSON.parse(JSON.stringify(initialData)));
        setPerfumeName(initialData.name);
        setImageUrl(initialData.image);
      } else {
        setPerfumeName('');
        setPreviewData(null); 
        setImageUrl('');
      }
      setError(null);
      setIsSaving(false);
    }
  }, [isOpen, initialData]);

  useEffect(() => {
    if (previewData?.image && (!initialData || !initialData.image)) {
      setImageUrl(previewData.image);
    } else if (initialData && initialData.image && previewData && previewData.image === initialData.image) {
        setImageUrl(previewData.image);
    }
  }, [previewData, initialData]);

  if (!isOpen) return null;

  // Robust UUID v4 Generator
  const generateId = () => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    // Fallback for older browsers
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
  };

  const handleGenerate = async () => {
    if (!perfumeName.trim()) return;
    setIsLoading(true);
    setError(null);
    
    try {
      const data = await generatePerfumeData(perfumeName);
      
      if (initialData) {
        setPreviewData(prev => ({
            ...data,
            id: initialData.id,
            rating: initialData.rating,
            userRatingsCount: initialData.userRatingsCount,
            price: initialData.price || prev?.price,
            stock: initialData.stock || prev?.stock,
            whatsapp: initialData.whatsapp || prev?.whatsapp,
            isPromotion: initialData.isPromotion || prev?.isPromotion,
            isLaunch: initialData.isLaunch || prev?.isLaunch
        }));
      } else {
        setPreviewData(data);
      }
      
      if (data.image) setImageUrl(data.image);
    } catch (err: any) {
      setError(`Erro: ${err.message || "O Al-Musk não conseguiu encontrar este perfume."}`);
      setPreviewData(prev => ({ ...prev, name: perfumeName })); 
    } finally {
      setIsLoading(false);
    }
  };

  const handleManualChange = (field: keyof Perfume, value: any) => {
    setPreviewData(prev => ({
      ...(prev || {}),
      [field]: value
    }));
  };

  const handleUsageChange = (field: keyof PerfumeUsage, value: string) => {
    setPreviewData(prev => {
      const current = prev || {};
      const usage = current.usage || {} as PerfumeUsage;
      return {
        ...current,
        usage: { ...usage, [field]: value }
      };
    });
  };

  const handleConfirm = async () => {
    if (isSaving) return;
    
    try {
      if (previewData) {
        setIsSaving(true);
        setError(null);
        
        const safeId = initialData?.id || previewData.id || generateId();
        
        const finalPerfume: Perfume = {
          ...(previewData as Perfume),
          name: previewData.name || "Novo Perfume",
          brand: previewData.brand || "Desconhecida",
          year: previewData.year || new Date().getFullYear().toString(),
          image: imageUrl || "https://placehold.co/400x600/f3f4f6/9ca3af?text=Sem+Imagem",
          id: safeId,
          rating: initialData?.rating || 0,
          userRatingsCount: initialData?.userRatingsCount || 0,
          price: previewData.price || 0,
          stock: previewData.stock || 0,
          whatsapp: previewData.whatsapp || "5519987671100",
          isPromotion: previewData.isPromotion || false,
          isLaunch: previewData.isLaunch || false,
          
          accords: previewData.accords || [],
          pyramid: previewData.pyramid || { top: [], heart: [], base: [] },
          usage: previewData.usage || {
            longevity: "", projection: "", gender: "Compartilhável", agreeability: "Fácil", 
            bestSeason: "", occasions: [], skinChemistry: "", hotWeatherPerformance: ""
          } as PerfumeUsage,
          inspirations: previewData.inspirations || [],
          suggestions: previewData.suggestions || { arab: [], nicheImport: [], national: [] },
          vibe: previewData.vibe || "Geral",
          description: previewData.description || ""
        };
        
        await onAdd(finalPerfume);
        setIsSaving(false);
      } else {
        setError("Nenhum dado para salvar.");
      }
    } catch (e: any) {
      console.error("Error constructing perfume data:", e);
      setError(`${e.message}`);
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 bg-black/90 backdrop-blur-md">
      <div className="bg-dark-900 border border-white/10 w-full sm:max-w-2xl sm:rounded-2xl p-6 shadow-2xl relative h-full sm:h-auto sm:max-h-[90vh] overflow-y-auto custom-scrollbar">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-white p-2 z-10 transition-colors">✕</button>
        
        <h2 className="text-2xl font-serif font-bold text-white mb-1 mt-6 sm:mt-0">
          {initialData ? 'Editar Perfume' : 'Adicionar Perfume'}
        </h2>
        <p className="text-sm text-gray-400 mb-6">
          {initialData ? 'Edite os dados manualmente ou use a IA.' : 'Cole o link para gerar a ficha técnica com imagem em alta resolução.'}
        </p>

        <div className="space-y-4 pb-20 sm:pb-0">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Link do Fragrantica (ou nome)</label>
            <div className="flex gap-2">
              <input 
                type="text" 
                value={perfumeName}
                onChange={(e) => setPerfumeName(e.target.value)}
                placeholder="Ex: https://www.fragrantica.com.br/perfume/..."
                className="flex-1 bg-black/40 border border-white/10 text-white placeholder-gray-600 rounded-lg px-4 py-3 focus:border-gold-500/50 outline-none transition-all"
                onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
              />
              <button 
                onClick={handleGenerate}
                disabled={isLoading || !perfumeName}
                className="bg-gold-500 hover:bg-gold-400 disabled:bg-gray-700 disabled:text-gray-500 text-black font-bold px-4 py-2 rounded-lg transition-colors flex items-center justify-center min-w-[60px]"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <span>✨ AI</span>
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-900/20 text-red-400 text-sm rounded-lg border border-red-500/20 font-bold">
              {error}
            </div>
          )}

          {previewData && (
            <div className="mt-4 p-4 bg-white/5 rounded-xl border border-gold-500/20 animate-fade-in space-y-4">
              
              <div className="flex flex-col gap-3">
                 <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-gray-400 uppercase whitespace-nowrap">Vibe:</span>
                    <input 
                      type="text"
                      className="w-full bg-black/40 text-white px-3 py-2 rounded-md text-sm font-bold border border-white/10 focus:border-gold-500/50 outline-none shadow-sm"
                      value={previewData.vibe || ''}
                      onChange={(e) => handleManualChange('vibe', e.target.value)}
                      placeholder="Ex: Poder"
                    />
                 </div>
                 
                 <div className="space-y-2">
                    <input 
                      type="text"
                      className="w-full font-bold text-white bg-transparent border-b border-white/10 focus:border-gold-500 outline-none py-1"
                      value={previewData.name || ''}
                      onChange={(e) => handleManualChange('name', e.target.value)}
                      placeholder="Nome do Perfume"
                    />
                    <div className="flex gap-2">
                      <input 
                        type="text"
                        className="w-1/2 text-xs text-gray-500 bg-transparent border-b border-white/10 focus:border-gold-500 outline-none py-1"
                        value={previewData.brand || ''}
                        onChange={(e) => handleManualChange('brand', e.target.value)}
                        placeholder="Marca"
                      />
                      <input 
                        type="text"
                        className="w-1/2 text-xs text-gray-500 bg-transparent border-b border-white/10 focus:border-gold-500 outline-none py-1"
                        value={previewData.year || ''}
                        onChange={(e) => handleManualChange('year', e.target.value)}
                        placeholder="Ano"
                      />
                    </div>
                 </div>
              </div>

              {/* Commercial Data Inputs - Responsive Grid */}
              <div className="bg-black/30 p-3 rounded-lg space-y-3 border border-white/5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="w-full">
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Preço (R$)</label>
                    <input 
                      type="number"
                      step="0.01"
                      className="w-full text-sm bg-black/40 text-white p-2 rounded border border-white/10 focus:border-gold-500/50 outline-none"
                      value={previewData.price !== undefined ? previewData.price : ''}
                      onChange={(e) => handleManualChange('price', e.target.value === '' ? 0 : parseFloat(e.target.value))}
                      placeholder="0.00"
                    />
                  </div>
                  <div className="w-full">
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Estoque</label>
                    <input 
                      type="number"
                      className="w-full text-sm bg-black/40 text-white p-2 rounded border border-white/10 focus:border-gold-500/50 outline-none"
                      value={previewData.stock !== undefined ? previewData.stock : ''}
                      onChange={(e) => handleManualChange('stock', e.target.value === '' ? 0 : parseInt(e.target.value))}
                      placeholder="0"
                    />
                  </div>
                  <div className="w-full">
                     <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">WhatsApp</label>
                     <input 
                      type="text"
                      className="w-full text-sm bg-black/40 text-white p-2 rounded border border-white/10 focus:border-gold-500/50 outline-none"
                      value={previewData.whatsapp || ''}
                      onChange={(e) => handleManualChange('whatsapp', e.target.value)}
                      placeholder="5519..."
                    />
                  </div>
                </div>

                {/* Status Toggles */}
                <div className="flex gap-4 border-t border-white/10 pt-3">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <div className="relative">
                      <input 
                        type="checkbox"
                        className="sr-only peer"
                        checked={previewData.isPromotion || false}
                        onChange={(e) => handleManualChange('isPromotion', e.target.checked)}
                      />
                      <div className="w-9 h-5 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-red-600"></div>
                    </div>
                    <span className="text-xs font-bold text-gray-400 uppercase">Promoção</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer select-none">
                     <div className="relative">
                      <input 
                        type="checkbox"
                        className="sr-only peer"
                        checked={previewData.isLaunch || false}
                        onChange={(e) => handleManualChange('isLaunch', e.target.checked)}
                      />
                      <div className="w-9 h-5 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                    </div>
                    <span className="text-xs font-bold text-gray-400 uppercase">Lançamento</span>
                  </label>
                </div>
              </div>

              {/* Usage Details Edits */}
              <div className="space-y-3 pt-2">
                 <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Notas de Pele</label>
                    <textarea 
                      className="w-full text-xs text-gray-300 bg-black/40 p-2 rounded border border-white/10 focus:border-gold-500/50 outline-none min-h-[60px]"
                      value={previewData.usage?.skinChemistry || ''}
                      onChange={(e) => handleUsageChange('skinChemistry', e.target.value)}
                      placeholder="Como o perfume evolui na pele..."
                    />
                 </div>
                 <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Performance em Climas Quentes</label>
                    <textarea 
                      className="w-full text-xs text-gray-300 bg-black/40 p-2 rounded border border-white/10 focus:border-gold-500/50 outline-none min-h-[60px]"
                      value={previewData.usage?.hotWeatherPerformance || ''}
                      onChange={(e) => handleUsageChange('hotWeatherPerformance', e.target.value)}
                      placeholder="Comportamento acima de 30 graus..."
                    />
                 </div>
              </div>

              {/* Image Input Section */}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">URL da Imagem (Alta Resolução)</label>
                <input 
                  type="text" 
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="Cole aqui a URL da imagem"
                  className="w-full bg-black/40 border border-white/10 text-white placeholder-gray-600 rounded-lg px-3 py-2 text-sm focus:border-gold-500/50 outline-none"
                />
                
                {imageUrl && (
                  <div className="mt-2 w-full h-40 bg-white/5 rounded-lg border border-white/10 flex items-center justify-center overflow-hidden relative group">
                    <img 
                      src={imageUrl} 
                      alt="Preview" 
                      className="h-full object-contain"
                      referrerPolicy="no-referrer"
                      onError={(e) => { e.currentTarget.src = 'https://placehold.co/400x600/1a1a1a/666?text=Erro+na+Imagem'; }}
                    />
                  </div>
                )}
              </div>

              <textarea 
                className="w-full text-xs text-gray-300 bg-black/40 p-2 rounded border border-white/10 focus:border-gold-500/50 outline-none min-h-[80px]"
                value={previewData.description || ''}
                onChange={(e) => handleManualChange('description', e.target.value)}
                placeholder="Descrição do perfumista..."
              />
              
              <button 
                onClick={handleConfirm}
                disabled={isSaving}
                className="w-full bg-gold-500 hover:bg-gold-400 disabled:bg-gray-700 text-black py-3 rounded-lg font-bold shadow-lg transform active:scale-[0.99] transition-all flex justify-center items-center gap-2"
              >
                {isSaving ? (
                    <>
                        <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                        <span>Salvando...</span>
                    </>
                ) : (
                    <span>{initialData ? 'Salvar Alterações' : 'Confirmar e Adicionar'}</span>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AddPerfumeModal;
