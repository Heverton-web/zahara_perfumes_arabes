
import React from 'react';
import { Perfume } from '../types';

interface PerfumeCardProps {
  perfume: Perfume;
  onClick: (perfume: Perfume) => void;
  isFavorite?: boolean;
  onToggleFavorite?: (e: React.MouseEvent, perfume: Perfume) => void;
  isSelectedForCompare?: boolean;
  onToggleCompare?: (e: React.MouseEvent, perfume: Perfume) => void;
  showActions?: boolean;
}

const PerfumeCard: React.FC<PerfumeCardProps> = ({ 
  perfume, 
  onClick, 
  isFavorite = false, 
  onToggleFavorite,
  isSelectedForCompare = false,
  onToggleCompare,
  showActions = true
}) => {
  const isOutOfStock = !perfume.stock || perfume.stock === 0;

  return (
    <div 
      onClick={() => onClick(perfume)}
      className={`group bg-white dark:bg-white/5 backdrop-blur-sm rounded-xl overflow-hidden flex flex-col h-full relative border transition-all duration-500 cursor-pointer
        ${isSelectedForCompare 
          ? 'border-gold-500 ring-1 ring-gold-500/50 shadow-[0_0_20px_rgba(197,160,40,0.2)]' 
          : 'border-gray-100 dark:border-white/5 hover:border-gold-500/30 hover:shadow-xl dark:hover:shadow-[0_0_30px_rgba(197,160,40,0.1)] hover:-translate-y-1'
        }`}
    >
      <div className="relative aspect-[3/4] p-6 flex items-center justify-center overflow-hidden z-10 bg-gray-50/50 dark:bg-transparent">
        
        {/* Out of Stock Overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 z-20 bg-white/70 dark:bg-black/70 backdrop-blur-[2px] flex items-center justify-center">
            <span className="bg-gray-200 dark:bg-dark-800 text-gray-800 dark:text-white text-[10px] md:text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-widest shadow-lg border border-gray-300 dark:border-white/20">
              Esgotado
            </span>
          </div>
        )}

        {/* Action Buttons (Top Right) */}
        {showActions && (
          <div className="absolute top-2 right-2 z-30 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
             {/* Favorite Button */}
             <button
               onClick={(e) => onToggleFavorite && onToggleFavorite(e, perfume)}
               className={`w-8 h-8 rounded-full flex items-center justify-center shadow-lg backdrop-blur-md border border-gray-100 dark:border-white/10 transition-all ${isFavorite ? 'bg-red-50 text-red-500 border-red-200 dark:bg-red-500/20 dark:border-red-500/50' : 'bg-white/90 dark:bg-black/40 text-gray-400 hover:text-red-500 dark:hover:text-white dark:hover:bg-black/60'}`}
               title="Favoritar"
             >
               <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill={isFavorite ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
             </button>

             {/* Compare Button */}
             <button
               onClick={(e) => onToggleCompare && onToggleCompare(e, perfume)}
               className={`w-8 h-8 rounded-full flex items-center justify-center shadow-lg backdrop-blur-md border border-gray-100 dark:border-white/10 transition-all ${isSelectedForCompare ? 'bg-gold-500 text-white dark:text-black border-gold-400' : 'bg-white/90 dark:bg-black/40 text-gray-400 hover:text-gold-500 dark:hover:text-gold-400 dark:hover:bg-black/60'}`}
               title="Comparar"
             >
               <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6M12 6v13M6 13v6M6 10h12"/></svg>
             </button>
          </div>
        )}

        {/* Mobile Always Visible Favorite */}
        {isFavorite && !showActions && (
           <div className="absolute top-2 right-2 z-20 text-red-500 drop-shadow-md">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
           </div>
        )}

        {/* Status Badges */}
        <div className="absolute top-2 left-2 md:top-3 md:left-3 z-10 flex flex-col gap-1 pointer-events-none">
          {perfume.isPromotion && (
              <div className="bg-red-600/90 backdrop-blur-sm text-white text-[8px] md:text-[10px] font-bold px-2 py-1 rounded border border-red-500/50 uppercase tracking-wide shadow-lg shadow-red-900/50">
                Promoção
              </div>
          )}
          {perfume.isLaunch && (
              <div className="bg-blue-600/90 backdrop-blur-sm text-white text-[8px] md:text-[10px] font-bold px-2 py-1 rounded border border-blue-500/50 uppercase tracking-wide shadow-lg shadow-blue-900/50">
                Lançamento
              </div>
          )}
        </div>

        {/* 
           SPOTLIGHT EFFECT:
           Dark mode: Radial gradient white->transparent.
           Light mode: subtle radial gradient gray->transparent.
        */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.05)_0%,rgba(0,0,0,0.01)_40%,transparent_70%)] dark:bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.25)_0%,rgba(255,255,255,0.05)_40%,transparent_70%)] transition-opacity duration-700"></div>

        <img 
          src={perfume.image} 
          alt={perfume.name}
          referrerPolicy="no-referrer"
          className={`w-full h-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.3)] dark:drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)] transform group-hover:scale-110 transition-transform duration-700 ease-in-out relative z-10 ${isOutOfStock ? 'opacity-40 grayscale' : ''}`}
          onError={(e) => { e.currentTarget.src = 'https://placehold.co/300x400/1a1a1a/666?text=No+Image'; }}
        />
      </div>
      
      <div className="p-4 bg-white dark:bg-white/5 border-t border-gray-100 dark:border-white/5 flex-grow flex flex-col justify-between relative z-20 backdrop-blur-sm">
        <div>
          <p className="text-[10px] md:text-xs text-gray-500 font-bold uppercase tracking-[0.15em] mb-1 group-hover:text-gold-600 dark:group-hover:text-gold-400 transition-colors">{perfume.brand}</p>
          <h3 className="text-sm md:text-lg font-serif font-bold text-gray-900 dark:text-gray-200 leading-tight mb-2 group-hover:text-black dark:group-hover:text-white transition-colors line-clamp-2">
            {perfume.name}
          </h3>
        </div>
        <div className="mt-2 flex justify-between items-center">
          <span className={`text-[10px] md:text-xs font-bold ${perfume.stock && perfume.stock > 0 ? 'text-gray-500' : 'text-red-500 dark:text-red-400'}`}>
             {perfume.stock ? `${perfume.stock} unid.` : '0 unid.'}
          </span>
          <span className={`text-xs md:text-sm font-bold tracking-wide ${perfume.isPromotion ? 'text-red-600 dark:text-red-400' : 'text-gold-700 dark:text-gold-200'}`}>
            {perfume.price ? `R$ ${perfume.price.toFixed(0)}` : 'Sob Consulta'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default PerfumeCard;
