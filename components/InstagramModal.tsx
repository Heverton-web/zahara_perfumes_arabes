
import React, { useRef } from 'react';
import { Perfume } from '../types';

interface InstagramModalProps {
  perfume: Perfume;
  isOpen: boolean;
  onClose: () => void;
}

const InstagramModal: React.FC<InstagramModalProps> = ({ perfume, isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/95 backdrop-blur-md animate-fade-in">
      <div className="flex flex-col items-center gap-4">
        <h2 className="text-white text-lg font-bold">Modo Vitrine (Capture a Tela)</h2>
        
        <div className="bg-dark-900 w-[350px] h-[350px] md:w-[500px] md:h-[500px] relative overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.8)] flex flex-col items-center justify-between p-6 md:p-10 border border-gold-500/30 rounded-none">
            {/* Background Decorations */}
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-gold-900/10 via-transparent to-transparent opacity-60 pointer-events-none"></div>
            <div className="absolute top-0 left-0 w-32 h-32 bg-gold-500/10 rounded-br-full blur-2xl -z-0"></div>
            <div className="absolute bottom-0 right-0 w-32 h-32 bg-gold-500/10 rounded-tl-full blur-2xl -z-0"></div>

            <div className="w-full text-center z-10">
                <p className="text-xs md:text-sm font-bold tracking-[0.3em] uppercase text-gold-500 mb-2">{perfume.brand}</p>
                <h1 className="text-3xl md:text-5xl font-serif font-bold text-white drop-shadow-lg">{perfume.name}</h1>
            </div>

            <div className="relative flex-1 w-full flex items-center justify-center z-10 my-4">
                 {/* Spotlight for White Background Images */}
                 <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.25)_0%,rgba(255,255,255,0.05)_40%,transparent_70%)]"></div>
                 
                 <img 
                    src={perfume.image} 
                    alt={perfume.name} 
                    className="max-h-full object-contain drop-shadow-[0_20px_40px_rgba(0,0,0,0.8)] relative z-10"
                    referrerPolicy="no-referrer"
                 />
                 <div className="absolute -right-2 top-10 bg-gold-500 text-black px-3 py-1 text-sm md:text-lg font-bold rotate-90 origin-right shadow-lg z-20">
                    {perfume.vibe.toUpperCase()}
                 </div>
            </div>

            <div className="w-full z-10 flex justify-between items-end border-t border-white/10 pt-4">
                <div className="text-left">
                    <p className="text-[10px] md:text-xs font-bold uppercase text-gray-500">Notas Principais</p>
                    <p className="text-xs md:text-sm font-serif text-gray-200 leading-tight max-w-[150px] md:max-w-[200px]">
                        {perfume.pyramid.heart.slice(0,3).join(' • ')}
                    </p>
                </div>
                <div className="text-right">
                    <p className="text-2xl md:text-4xl font-serif font-bold text-white drop-shadow-md">
                        R$ {perfume.price?.toFixed(0)}
                    </p>
                    <p className="text-[10px] md:text-xs font-bold uppercase text-gold-500">Disponível na Zahara</p>
                </div>
            </div>
        </div>

        <button 
            onClick={onClose}
            className="text-white bg-white/10 hover:bg-white/20 px-6 py-2 rounded-full font-bold transition-colors border border-white/10"
        >
            Fechar Vitrine
        </button>
      </div>
    </div>
  );
};

export default InstagramModal;
