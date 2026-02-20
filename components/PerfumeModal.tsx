
import React, { useState, useEffect } from 'react';
import { Perfume } from '../types';
import InstagramModal from './InstagramModal';

interface PerfumeModalProps {
  perfume: Perfume | null;
  isOpen: boolean;
  onClose: () => void;
  onRate: (id: string, newRating: number) => void;
  isAdmin?: boolean;
  onDelete?: (id: string) => Promise<void>; 
  onEdit?: (perfume: Perfume) => void;
}

type Tab = 'ficha' | 'piramide' | 'guia' | 'sugestoes';

export const PerfumeModal: React.FC<PerfumeModalProps> = ({ 
  perfume, 
  isOpen, 
  onClose, 
  onRate, 
  isAdmin = false,
  onDelete,
  onEdit
}) => {
  const [activeTab, setActiveTab] = useState<Tab>('ficha');
  const [isDeleting, setIsDeleting] = useState(false);
  const [isProcessingDelete, setIsProcessingDelete] = useState(false); 
  const [showInsta, setShowInsta] = useState(false);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  if (!isOpen || !perfume) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  const confirmDelete = async () => {
    if (onDelete) {
      setIsProcessingDelete(true);
      try {
        await onDelete(perfume.id);
        onClose(); // Close modal after delete
      } catch (error) {
        console.error("Delete failed", error);
        alert("Erro ao excluir. Tente novamente.");
        setIsProcessingDelete(false);
      }
    }
  };

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: 'ficha', label: 'Sobre', icon: '✨' },
    { id: 'piramide', label: 'Pirâmide', icon: '🔺' },
    { id: 'guia', label: 'Guia de Uso', icon: '🧭' },
    { id: 'sugestoes', label: 'Similares', icon: '💎' },
  ];

  return (
    <>
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-0 md:p-4 bg-black/50 dark:bg-black/90 backdrop-blur-md transition-opacity duration-300"
      onClick={handleBackdropClick}
    >
      <div className="bg-white dark:bg-dark-900 border border-gray-200 dark:border-white/10 w-full h-[100dvh] md:h-[90vh] md:max-w-6xl md:rounded-3xl flex flex-col md:flex-row shadow-2xl dark:shadow-[0_0_50px_rgba(0,0,0,0.8)] relative overflow-hidden animate-slide-up">
        
        {/* Close Button (Desktop & Mobile) */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-[60] p-2 bg-white/80 dark:bg-black/50 hover:bg-white dark:hover:bg-white/20 text-gray-800 dark:text-white rounded-full shadow-lg border border-gray-200 dark:border-white/10 transition-all hover:scale-110 backdrop-blur-md"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>

        {/* --- LEFT COLUMN: IMAGE & ACTIONS --- */}
        <div className="w-full md:w-5/12 lg:w-4/12 bg-gray-50 dark:bg-dark-950 flex flex-col relative shrink-0 border-r border-gray-200 dark:border-white/5">
            
            {/* Main Image Area */}
            <div className="flex-1 relative flex items-center justify-center p-8 md:p-12 overflow-hidden group">
                
                {/* Background Decor & Spotlight */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/60 dark:from-white/20 via-white/20 dark:via-white/5 to-transparent opacity-100"></div>
                
                {/* Badges */}
                <div className="absolute top-6 left-6 flex flex-col gap-2 z-10">
                    {perfume.isPromotion && (
                    <span className="bg-red-600/90 backdrop-blur-sm text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-lg shadow-red-900/50 uppercase tracking-wider animate-pulse border border-red-500/30">
                        Oferta
                    </span>
                    )}
                    {perfume.isLaunch && (
                    <span className="bg-blue-600/90 backdrop-blur-sm text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-lg shadow-blue-900/50 uppercase tracking-wider border border-blue-500/30">
                        Novo
                    </span>
                    )}
                </div>

                {/* Vibe Badge */}
                <div className="absolute top-6 right-6 z-10">
                   <span className="bg-gold-500/10 text-gold-600 dark:text-gold-400 border border-gold-500/30 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider backdrop-blur-sm shadow-[0_0_10px_rgba(197,160,40,0.1)]">
                      {perfume.vibe}
                   </span>
                </div>

                {/* Perfume Image */}
                <img 
                  src={perfume.image} 
                  alt={perfume.name} 
                  referrerPolicy="no-referrer"
                  className="relative z-10 max-h-[40vh] md:max-h-[50vh] w-auto object-contain drop-shadow-2xl dark:drop-shadow-[0_15px_30px_rgba(0,0,0,0.8)] transition-transform duration-700 group-hover:scale-105"
                  onError={(e) => { e.currentTarget.src = 'https://placehold.co/400x600/1a1a1a/666?text=Sem+Imagem'; }}
                />

                {/* Instagram Button */}
                <button 
                  onClick={() => setShowInsta(true)}
                  className="absolute bottom-6 right-6 z-20 bg-white/80 dark:bg-white/10 text-gray-800 dark:text-white p-3 rounded-full shadow-xl hover:text-pink-600 dark:hover:text-pink-400 hover:scale-110 transition-all border border-white/20 dark:border-white/10 group/insta backdrop-blur-md"
                  title="Modo Vitrine (Instagram)"
                >
                   <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
                </button>
            </div>

            {/* Desktop Pricing & CTA (Hidden on Mobile) */}
            <div className="hidden md:flex flex-col p-8 bg-white dark:bg-black/40 border-t border-gray-200 dark:border-white/5 z-20 backdrop-blur-sm">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Preço Atual</span>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${perfume.stock ? 'bg-green-100 dark:bg-green-500/10 text-green-700 dark:text-green-400 border-green-200 dark:border-green-500/20' : 'bg-red-100 dark:bg-red-500/10 text-red-700 dark:text-red-400 border-red-200 dark:border-red-500/20'}`}>
                        {perfume.stock ? 'Disponível' : 'Esgotado'}
                    </span>
                </div>
                
                <div className="flex items-baseline gap-3 mb-6">
                    <span className="text-4xl font-serif font-bold text-gray-900 dark:text-white drop-shadow-sm">
                        {perfume.price ? `R$ ${perfume.price.toFixed(0)}` : 'Consulte'}
                    </span>
                    {perfume.isPromotion && perfume.price && (
                        <span className="text-sm text-gray-400 dark:text-gray-500 line-through decoration-red-400 dark:decoration-red-500/50">
                           R$ {(perfume.price * 1.2).toFixed(0)}
                        </span>
                    )}
                </div>

                <a 
                   href={`https://wa.me/${perfume.whatsapp || '5519987671100'}?text=Olá, tenho interesse no perfume ${perfume.name}.`}
                   target="_blank"
                   rel="noopener noreferrer"
                   className="w-full bg-gold-500 hover:bg-gold-400 text-black py-4 rounded-xl font-bold text-sm tracking-wide shadow-lg dark:shadow-[0_0_20px_rgba(197,160,40,0.3)] transition-all flex items-center justify-center gap-3 group"
                >
                    <span>FALAR COM ESPECIALISTA</span>
                    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current text-black group-hover:scale-110 transition-transform"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
                </a>

                {isAdmin && (
                  <div className="flex gap-2 mt-4">
                     <button onClick={() => onEdit && onEdit(perfume)} className="flex-1 py-2 rounded-lg border border-gray-300 dark:border-white/20 text-xs font-bold text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">Editar</button>
                     <button onClick={() => setIsDeleting(true)} className="flex-1 py-2 rounded-lg border border-red-200 dark:border-red-500/20 text-xs font-bold text-red-600 dark:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors">Excluir</button>
                  </div>
                )}
                 
                 {/* Delete Confirmation */}
                 {isDeleting && (
                    <div className="absolute inset-0 bg-white/95 dark:bg-dark-900/95 backdrop-blur z-30 flex flex-col items-center justify-center p-6 text-center animate-fade-in border border-red-200 dark:border-red-500/30">
                       <p className="font-bold text-gray-900 dark:text-gray-200 mb-4">Tem certeza que deseja excluir este perfume?</p>
                       <div className="flex gap-3 w-full">
                          <button onClick={() => setIsDeleting(false)} className="flex-1 py-3 border border-gray-300 dark:border-white/20 text-gray-600 dark:text-gray-300 rounded-xl font-bold text-sm hover:bg-gray-100 dark:hover:bg-white/10">Cancelar</button>
                          <button onClick={confirmDelete} className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold text-sm hover:bg-red-700 shadow-lg">
                            {isProcessingDelete ? '...' : 'Excluir'}
                          </button>
                       </div>
                    </div>
                 )}
            </div>
        </div>

        {/* --- RIGHT COLUMN: CONTENT --- */}
        <div className="w-full md:w-7/12 lg:w-8/12 flex flex-col bg-white dark:bg-dark-900 overflow-hidden relative">
            
            {/* Header Content */}
            <div className="px-6 pt-6 pb-2 md:px-10 md:pt-10 md:pb-4 shrink-0">
                <p className="text-gold-600 dark:text-gold-500 text-xs font-bold tracking-[0.2em] uppercase mb-2">{perfume.brand}</p>
                <h2 className="text-3xl md:text-5xl font-serif font-bold text-gray-900 dark:text-white leading-tight mb-2 drop-shadow-sm">{perfume.name}</h2>
                <div className="flex items-center gap-2 mb-4">
                   <div className="flex text-gold-500 dark:text-gold-400 text-lg shadow-gold-glow">
                      {'★'.repeat(Math.round(perfume.rating || 0))}
                      <span className="text-gray-300 dark:text-gray-700">{'★'.repeat(5 - Math.round(perfume.rating || 0))}</span>
                   </div>
                   <span className="text-xs text-gray-400 dark:text-gray-500 font-bold">({perfume.userRatingsCount} avaliações)</span>
                </div>

                {/* Tabs Navigation */}
                <div className="flex items-center gap-6 border-b border-gray-100 dark:border-white/10 overflow-x-auto scrollbar-hide">
                    {tabs.map((tab) => (
                        <button
                          key={tab.id}
                          onClick={() => setActiveTab(tab.id)}
                          className={`pb-3 text-sm font-bold tracking-wide uppercase transition-all whitespace-nowrap border-b-2 ${
                             activeTab === tab.id 
                             ? 'text-gray-900 dark:text-gold-400 border-gold-500 shadow-[0_4px_10px_-5px_rgba(197,160,40,0.5)]' 
                             : 'text-gray-400 dark:text-gray-500 border-transparent hover:text-gray-600 dark:hover:text-gray-300'
                          }`}
                        >
                           <span className="mr-1 opacity-70 hidden md:inline">{tab.icon}</span> {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Scrollable Content Area */}
            <div className="flex-1 overflow-y-auto custom-scrollbar px-6 py-6 md:px-10 md:pb-10 bg-white dark:bg-dark-900 text-gray-600 dark:text-gray-300">
                
                {/* TAB: FICHA (SOBRE) */}
                {activeTab === 'ficha' && (
                    <div className="space-y-8 animate-fade-in max-w-2xl">
                        <div className="relative pl-6 border-l-4 border-gold-200 dark:border-gold-500/50">
                           <p className="text-lg md:text-xl text-gray-700 dark:text-gray-300 font-serif italic leading-relaxed">
                             "{perfume.description}"
                           </p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                           <div className="bg-gray-50 dark:bg-white/5 p-4 rounded-xl border border-gray-100 dark:border-white/5 hover:border-gray-200 dark:hover:border-white/10 transition-colors">
                              <span className="block text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-widest mb-1">Ano</span>
                              <span className="text-lg font-serif font-bold text-gray-900 dark:text-white">{perfume.year}</span>
                           </div>
                           <div className="bg-gray-50 dark:bg-white/5 p-4 rounded-xl border border-gray-100 dark:border-white/5 hover:border-gray-200 dark:hover:border-white/10 transition-colors">
                              <span className="block text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-widest mb-1">Gênero</span>
                              <span className="text-lg font-serif font-bold text-gray-900 dark:text-white">{perfume.usage.gender}</span>
                           </div>
                        </div>

                        <div>
                           <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                             Inspirado Em
                           </h3>
                           <div className="space-y-3">
                              {perfume.inspirations.map((insp, idx) => (
                                 <div key={idx} className="flex items-center justify-between p-4 rounded-xl border border-gray-100 dark:border-white/5 bg-gray-50 dark:bg-white/5 hover:border-gold-200 dark:hover:border-gold-500/30 hover:shadow-sm dark:hover:shadow-[0_0_15px_rgba(197,160,40,0.1)] transition-all group">
                                     <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-black/50 flex items-center justify-center text-gray-400 dark:text-gray-500 group-hover:text-gold-600 dark:group-hover:text-gold-400 transition-colors border border-gray-200 dark:border-white/10">
                                           <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"></path><line x1="16" y1="8" x2="2" y2="22"></line><line x1="17.5" y1="15" x2="9" y2="15"></line></svg>
                                        </div>
                                        <span className="font-bold text-gray-700 dark:text-gray-300">{insp.name}</span>
                                     </div>
                                     <div className="flex flex-col items-end">
                                        <div className="w-24 h-1.5 bg-gray-200 dark:bg-black/50 rounded-full overflow-hidden border border-gray-100 dark:border-white/5">
                                            <div className="h-full bg-gradient-to-r from-gold-300 to-gold-500 dark:from-gold-600 dark:to-gold-400 shadow-[0_0_10px_rgba(197,160,40,0.5)]" style={{ width: `${insp.similarity}%` }}></div>
                                        </div>
                                        <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 mt-1">{insp.similarity}% Similaridade</span>
                                     </div>
                                 </div>
                              ))}
                           </div>
                        </div>
                    </div>
                )}

                {/* TAB: PIRÂMIDE */}
                {activeTab === 'piramide' && (
                    <div className="space-y-8 animate-fade-in max-w-2xl">
                        
                        {/* Visual Pyramid */}
                        <div className="relative py-4 flex flex-col items-center gap-2">
                             {/* Top */}
                             <div className="w-full bg-yellow-50 dark:bg-yellow-500/10 border border-yellow-100 dark:border-yellow-500/20 p-4 rounded-t-2xl text-center relative overflow-hidden group hover:bg-yellow-100 dark:hover:bg-yellow-500/20 transition-colors backdrop-blur-sm">
                                <div className="absolute top-2 left-2 text-[10px] font-bold text-yellow-600 dark:text-yellow-500/50 uppercase">Topo</div>
                                <div className="text-2xl mb-2 drop-shadow-lg">🍋</div>
                                <p className="text-sm font-bold text-gray-800 dark:text-yellow-100">{perfume.pyramid.top.join(" • ")}</p>
                             </div>
                             {/* Heart */}
                             <div className="w-[95%] bg-pink-50 dark:bg-pink-500/10 border border-pink-100 dark:border-pink-500/20 p-4 text-center relative overflow-hidden group hover:bg-pink-100 dark:hover:bg-pink-500/20 transition-colors backdrop-blur-sm">
                                <div className="absolute top-2 left-2 text-[10px] font-bold text-pink-600 dark:text-pink-500/50 uppercase">Coração</div>
                                <div className="text-2xl mb-2 drop-shadow-lg">🌺</div>
                                <p className="text-sm font-bold text-gray-800 dark:text-pink-100">{perfume.pyramid.heart.join(" • ")}</p>
                             </div>
                             {/* Base */}
                             <div className="w-[90%] bg-amber-50 dark:bg-amber-700/10 border border-amber-100 dark:border-amber-600/20 p-4 rounded-b-2xl text-center relative overflow-hidden group hover:bg-amber-100 dark:hover:bg-amber-700/20 transition-colors backdrop-blur-sm">
                                <div className="absolute top-2 left-2 text-[10px] font-bold text-amber-700 dark:text-amber-500/50 uppercase">Base</div>
                                <div className="text-2xl mb-2 drop-shadow-lg">🪵</div>
                                <p className="text-sm font-bold text-gray-800 dark:text-amber-100">{perfume.pyramid.base.join(" • ")}</p>
                             </div>
                        </div>

                        {/* Accords Bars */}
                        <div>
                           <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-4">Acordes Principais</h3>
                           <div className="space-y-3">
                              {perfume.accords.map((accord, idx) => (
                                 <div key={idx} className="flex items-center gap-3">
                                    <span className="w-24 text-xs font-bold text-gray-500 dark:text-gray-400 text-right">{accord.name}</span>
                                    <div className="flex-1 h-3 bg-gray-100 dark:bg-black/50 rounded-full overflow-hidden border border-gray-100 dark:border-white/5">
                                       <div 
                                          className="h-full rounded-full opacity-80 shadow-[0_0_10px_rgba(255,255,255,0.2)]"
                                          style={{ width: `${accord.percentage}%`, backgroundColor: accord.color }}
                                       ></div>
                                    </div>
                                    <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 w-8">{accord.percentage}%</span>
                                 </div>
                              ))}
                           </div>
                        </div>
                    </div>
                )}

                {/* TAB: GUIA */}
                {activeTab === 'guia' && (
                    <div className="space-y-6 animate-fade-in max-w-3xl">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {[
                              { label: 'Fixação', val: perfume.usage.longevity, icon: '⏳' },
                              { label: 'Projeção', val: perfume.usage.projection, icon: '📡' },
                              { label: 'Estação', val: perfume.usage.bestSeason, icon: '🌡️' },
                              { label: 'Uso', val: perfume.usage.agreeability, icon: '👍' }
                            ].map((item, i) => (
                                <div key={i} className="bg-gray-50 dark:bg-white/5 p-4 rounded-xl border border-gray-100 dark:border-white/5 hover:border-gold-200 dark:hover:border-gold-500/20 flex flex-col items-center text-center transition-colors">
                                    <span className="text-2xl mb-2 drop-shadow-md">{item.icon}</span>
                                    <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wide mb-1">{item.label}</span>
                                    <span className="text-xs font-bold text-gray-800 dark:text-gray-200">{item.val}</span>
                                </div>
                            ))}
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="p-5 rounded-2xl bg-orange-50 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-500/20 hover:bg-orange-100 dark:hover:bg-orange-900/20 transition-colors">
                                <h4 className="font-bold text-orange-600 dark:text-orange-400 text-sm mb-2 flex items-center gap-2">☀️ Climas Quentes</h4>
                                <p className="text-xs text-orange-800 dark:text-orange-200/80 leading-relaxed">
                                    {perfume.usage.hotWeatherPerformance || 'Informação não disponível.'}
                                </p>
                            </div>
                            <div className="p-5 rounded-2xl bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-500/20 hover:bg-blue-100 dark:hover:bg-blue-900/20 transition-colors">
                                <h4 className="font-bold text-blue-600 dark:text-blue-400 text-sm mb-2 flex items-center gap-2">💧 Notas de Pele</h4>
                                <p className="text-xs text-blue-800 dark:text-blue-200/80 leading-relaxed">
                                    {perfume.usage.skinChemistry || 'Informação não disponível.'}
                                </p>
                            </div>
                        </div>

                        <div>
                            <h4 className="font-bold text-gray-900 dark:text-gray-300 text-sm mb-3">Ocasiões Perfeitas</h4>
                            <div className="flex flex-wrap gap-2">
                                {perfume.usage.occasions.map((occ, i) => (
                                    <span key={i} className="px-4 py-2 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg text-xs font-bold text-gray-600 dark:text-gray-300 shadow-sm hover:border-gold-300 dark:hover:border-gold-500/30 transition-colors">
                                        {occ}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB: SUGESTÕES */}
                {activeTab === 'sugestoes' && (
                    <div className="space-y-8 animate-fade-in max-w-3xl">
                        {[
                          { title: 'Na mesma vibe (Árabes)', icon: '🕌', list: perfume.suggestions.arab, color: 'text-gold-600 dark:text-gold-400', bg: 'bg-gold-50 dark:bg-gold-500/10 border-gold-100 dark:border-gold-500/20' },
                          { title: 'Importados & Nicho', icon: '💎', list: perfume.suggestions.nicheImport, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-500/10 border-blue-100 dark:border-blue-500/20' },
                          { title: 'Nacionais (Brasil)', icon: '🇧🇷', list: perfume.suggestions.national, color: 'text-green-600 dark:text-green-400', bg: 'bg-green-50 dark:bg-green-500/10 border-green-100 dark:border-green-500/20' }
                        ].map((group, idx) => (
                            <div key={idx}>
                                <h3 className={`text-sm font-bold ${group.color} uppercase tracking-widest mb-4 flex items-center gap-2`}>
                                    <span className="text-lg">{group.icon}</span> {group.title}
                                </h3>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                    {group.list.map((sug, i) => (
                                        <div key={i} className="group/card bg-gray-50 dark:bg-white/5 p-4 rounded-xl border border-gray-100 dark:border-white/5 hover:border-gray-300 dark:hover:border-white/20 hover:bg-gray-100 dark:hover:bg-white/10 transition-all cursor-default flex flex-col items-center text-center">
                                            <div className={`w-10 h-10 rounded-full border ${group.bg} flex items-center justify-center mb-3 group-hover/card:scale-110 transition-transform`}>
                                                <span className="text-lg opacity-80">{group.icon}</span>
                                            </div>
                                            <span className="text-xs font-bold text-gray-800 dark:text-gray-200">{sug.name}</span>
                                            {sug.brand && <span className="text-[10px] text-gray-400 dark:text-gray-500 mt-1">{sug.brand}</span>}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

            </div>
            
            {/* Mobile Footer CTA (Sticky) */}
            <div className="md:hidden p-4 bg-white dark:bg-dark-900 border-t border-gray-200 dark:border-white/10 flex items-center gap-4 shrink-0 shadow-[0_-10px_20px_rgba(0,0,0,0.05)] dark:shadow-[0_-10px_20px_rgba(0,0,0,0.5)] z-50">
                <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase">Preço</span>
                    <span className="text-xl font-serif font-bold text-gray-900 dark:text-white">
                       {perfume.price ? `R$ ${perfume.price.toFixed(0)}` : 'N/A'}
                    </span>
                </div>
                <a 
                   href={`https://wa.me/${perfume.whatsapp || '5519987671100'}?text=Olá, tenho interesse no perfume ${perfume.name}.`}
                   target="_blank"
                   rel="noopener noreferrer"
                   className="flex-1 bg-gold-500 text-black h-12 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-gold-900/20 active:scale-95 transition-transform"
                >
                    <span>COMPRAR</span>
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
                </a>
            </div>

        </div>

      </div>
      
      {showInsta && (
         <InstagramModal 
            perfume={perfume}
            isOpen={true}
            onClose={() => setShowInsta(false)}
         />
      )}
    </div>
    </>
  );
};
