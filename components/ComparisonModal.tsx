
import React from 'react';
import { Perfume } from '../types';

interface ComparisonModalProps {
  perfumes: Perfume[];
  isOpen: boolean;
  onClose: () => void;
  onRemove: (id: string) => void;
}

const ComparisonModal: React.FC<ComparisonModalProps> = ({ perfumes, isOpen, onClose, onRemove }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 dark:bg-black/90 backdrop-blur-md animate-fade-in">
      <div className="bg-white dark:bg-dark-900 border border-gray-200 dark:border-white/10 w-full max-w-5xl h-[85vh] rounded-2xl shadow-2xl dark:shadow-[0_0_50px_rgba(0,0,0,0.8)] flex flex-col relative animate-slide-up overflow-hidden">
        
        {/* Header */}
        <div className="p-4 border-b border-gray-200 dark:border-white/10 flex justify-between items-center bg-gray-50 dark:bg-black/20">
          <h2 className="text-xl font-serif font-bold text-gray-900 dark:text-white">Comparador de Fragrâncias</h2>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-white/10 rounded-full transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        {/* Comparison Table */}
        <div className="flex-1 overflow-x-auto overflow-y-auto custom-scrollbar p-6 bg-gray-50 dark:bg-dark-950">
          {perfumes.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 dark:text-gray-500">
              <span className="text-4xl mb-2">⚖️</span>
              <p>Selecione perfumes para comparar</p>
            </div>
          ) : (
            <div className="flex gap-4 min-w-max">
              {/* Labels Column */}
              <div className="w-32 flex-shrink-0 pt-60 space-y-6 text-right font-bold text-gold-600 dark:text-gold-500 text-xs uppercase tracking-wider">
                <div className="h-8 flex items-center justify-end">Marca</div>
                <div className="h-8 flex items-center justify-end">Família</div>
                <div className="h-8 flex items-center justify-end">Fixação</div>
                <div className="h-8 flex items-center justify-end">Projeção</div>
                <div className="h-8 flex items-center justify-end">Melhor Estação</div>
                <div className="h-20 flex items-start justify-end pt-2">Notas Topo</div>
                <div className="h-20 flex items-start justify-end pt-2">Notas Coração</div>
                <div className="h-20 flex items-start justify-end pt-2">Notas Fundo</div>
                <div className="h-8 flex items-center justify-end">Preço</div>
              </div>

              {/* Perfume Columns */}
              {perfumes.map((p) => (
                <div key={p.id} className="w-64 flex-shrink-0 bg-white dark:bg-white/5 rounded-2xl p-4 border border-gray-200 dark:border-white/5 shadow-lg relative group hover:border-gold-300 dark:hover:border-gold-500/20 transition-all">
                  <button 
                    onClick={() => onRemove(p.id)}
                    className="absolute top-2 right-2 bg-red-50 dark:bg-red-500/10 text-red-500 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500 hover:text-white"
                    title="Remover"
                  >
                     <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                  </button>

                  <div className="h-60 flex flex-col items-center mb-6">
                    <img src={p.image} alt={p.name} className="h-40 object-contain mb-4 drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)]" />
                    <h3 className="font-bold text-lg text-center leading-tight text-gray-900 dark:text-white">{p.name}</h3>
                    <div className="text-gold-500 dark:text-gold-400 text-sm font-bold mt-1">{p.rating} ★</div>
                  </div>

                  <div className="space-y-6 text-center text-sm text-gray-600 dark:text-gray-300">
                    <div className="h-8 flex items-center justify-center font-bold text-gray-800 dark:text-white">{p.brand}</div>
                    <div className="h-8 flex items-center justify-center">{p.vibe}</div>
                    <div className="h-8 flex items-center justify-center">{p.usage.longevity}</div>
                    <div className="h-8 flex items-center justify-center">{p.usage.projection}</div>
                    <div className="h-8 flex items-center justify-center">{p.usage.bestSeason}</div>
                    <div className="h-20 flex items-center justify-center text-xs text-gray-500 dark:text-gray-400 leading-tight">{p.pyramid.top.join(', ')}</div>
                    <div className="h-20 flex items-center justify-center text-xs text-gray-500 dark:text-gray-400 leading-tight">{p.pyramid.heart.join(', ')}</div>
                    <div className="h-20 flex items-center justify-center text-xs text-gray-500 dark:text-gray-400 leading-tight">{p.pyramid.base.join(', ')}</div>
                    <div className="h-8 flex items-center justify-center font-bold text-lg text-gray-900 dark:text-white">R$ {p.price?.toFixed(0)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ComparisonModal;
