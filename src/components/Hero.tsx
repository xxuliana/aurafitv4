import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, User } from 'lucide-react';
import { Banner } from '../types';

interface HeroProps {
  banners: Banner[];
  currentBannerIndex: number;
  setCurrentBannerIndex: (idx: number) => void;
  isAdmin: boolean;
  onNewBanner: () => void;
  onOpenAdmin: () => void;
}

export const Hero = ({
  banners,
  currentBannerIndex,
  setCurrentBannerIndex,
  isAdmin,
  onNewBanner,
  onOpenAdmin
}: HeroProps) => {
  return (
    <section className="relative aspect-[3/4] md:aspect-[21/9] w-full overflow-hidden bg-gray/5">
      <AnimatePresence mode="wait">
        {banners.length > 0 ? (
          <motion.div
            key={banners[currentBannerIndex].id}
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <img 
              src={banners[currentBannerIndex].image} 
              alt={banners[currentBannerIndex].title} 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-dark/40 via-transparent to-dark/20" />
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 pt-24 md:pt-32">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.8 }}
                className="max-w-4xl"
              >
                {banners[currentBannerIndex].subtitle && (
                  <h2 className="text-xs md:text-sm uppercase tracking-[0.6em] text-white font-black mb-6 drop-shadow-lg">{banners[currentBannerIndex].subtitle}</h2>
                )}
                {banners[currentBannerIndex].title && (
                  <h3 className="text-5xl md:text-8xl font-serif text-white italic tracking-tighter mb-12 leading-[0.9] drop-shadow-2xl">{banners[currentBannerIndex].title}</h3>
                )}
                {banners[currentBannerIndex].link && (
                  <a 
                    href={banners[currentBannerIndex].link} 
                    className="inline-block px-12 py-5 bg-white text-dark rounded-full font-black text-[10px] uppercase tracking-[0.3em] hover:bg-primary hover:text-white transition-all shadow-[0_20px_50px_rgba(0,0,0,0.3)] hover:scale-110 active:scale-95"
                  >
                    Comprar Agora
                  </a>
                )}
              </motion.div>
            </div>
          </motion.div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-dark/20 italic font-serif">Nenhum banner cadastrado</p>
          </div>
        )}
      </AnimatePresence>

      {/* Banner Indicators */}
      {banners.length > 1 && !banners.some(b => b.isFixed) && (
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex gap-4 z-30">
          {banners.map((_, idx) => (
            <button 
              key={idx}
              onClick={() => setCurrentBannerIndex(idx)}
              className={`h-1 rounded-full transition-all duration-700 ${currentBannerIndex === idx ? 'bg-white w-12' : 'bg-white/30 w-4 hover:bg-white/60'}`}
            />
          ))}
        </div>
      )}

      {/* Quick Admin Actions */}
      {isAdmin && (
        <div className="absolute top-32 right-8 z-40 flex flex-col gap-3">
          <button 
            onClick={onNewBanner}
            className="p-4 bg-white/90 backdrop-blur-md rounded-full shadow-2xl text-primary hover:bg-primary hover:text-white transition-all hover:scale-110 active:scale-90"
            title="Novo Banner"
          >
            <Plus size={22} />
          </button>
          <button 
            onClick={onOpenAdmin}
            className="p-4 bg-white/90 backdrop-blur-md rounded-full shadow-2xl text-dark hover:bg-dark hover:text-white transition-all hover:scale-110 active:scale-90"
            title="Painel Admin"
          >
            <User size={22} />
          </button>
        </div>
      )}
    </section>
  );
};
