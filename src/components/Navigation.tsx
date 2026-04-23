import React from 'react';
import { Menu, User, ShoppingBag } from 'lucide-react';

interface NavigationProps {
  scrolled: boolean;
  onOpenMenu: () => void;
  onOpenAdmin: () => void;
}

export const Navigation = ({ scrolled, onOpenMenu, onOpenAdmin }: NavigationProps) => {
  const navColor = scrolled ? 'text-dark' : 'text-white';
  const bgColor = scrolled ? 'bg-dark' : 'bg-white';

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-500 ${
      scrolled ? 'bg-white/80 backdrop-blur-md shadow-[0_10px_40px_rgba(0,0,0,0.03)] py-4' : 'bg-transparent py-8'
    }`}>
      <div className="container mx-auto px-6 max-w-7xl flex justify-between items-center">
        <button 
          className={`group flex items-center gap-3 ${navColor}`} 
          onClick={onOpenMenu}
        >
          <div className="flex flex-col gap-1">
            <span className={`w-6 h-0.5 ${bgColor} group-hover:bg-primary transition-all group-hover:w-8`} />
            <span className={`w-8 h-0.5 ${bgColor} group-hover:bg-primary transition-all`} />
            <span className={`w-4 h-0.5 ${bgColor} group-hover:bg-primary transition-all group-hover:w-8`} />
          </div>
          <span className="hidden md:block text-[10px] font-bold uppercase tracking-[0.3em] opacity-40 group-hover:opacity-100 transition-all">Menu</span>
        </button>

        <div 
          className={`absolute left-1/2 -translate-x-1/2 flex flex-col items-center cursor-pointer group ${navColor}`} 
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <h1 className="text-3xl md:text-4xl font-serif font-black tracking-tighter group-hover:scale-105 transition-transform duration-500 drop-shadow-sm">AURA</h1>
          <span className={`text-[9px] md:text-[11px] uppercase tracking-[0.4em] font-light -mt-2 text-primary drop-shadow-sm`}>FIT</span>
        </div>

        <div className={`flex items-center gap-2 ${navColor}`}>
          <button 
            className="p-3 hover:text-primary transition-all hover:scale-110 hidden md:block" 
            onClick={onOpenAdmin}
          >
            <User size={22} strokeWidth={1.5} />
          </button>
          <a 
            href="https://wa.me/5591983770237" 
            className="p-3 hover:text-primary transition-all hover:scale-110 relative group"
          >
            <ShoppingBag size={22} strokeWidth={1.5} />
            <span className={`absolute top-2 right-2 w-2 h-2 bg-primary rounded-full border-2 ${scrolled ? 'border-white' : 'border-dark'} animate-pulse`}></span>
          </a>
        </div>
      </div>
    </nav>
  );
};
