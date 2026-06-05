import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, ArrowDown, ChevronRight, Compass } from 'lucide-react';

interface HeroProps {
  onExploreClick: () => void;
  onCategoryFilter: (category: string) => void;
}

export default function Hero({ onExploreClick, onCategoryFilter }: HeroProps) {
  const categories = [
    { name: "Men's Watches", tag: "Men", bg: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=500&q=80", subtitle: "Refined Power" },
    { name: "Women's Watches", tag: "Women", bg: "https://images.unsplash.com/photo-1539874754764-5a96559165b0?auto=format&fit=crop&w=500&q=80", subtitle: "Regal Elegance" },
    { name: "Couple Watches", tag: "Couple", bg: "https://images.unsplash.com/photo-1612817288484-6f916006741a?auto=format&fit=crop&w=500&q=80", subtitle: "Synchronized Devotion" },
    { name: "Premium Collection", tag: "Premium", bg: "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=500&q=80", subtitle: "Horology Masterpiece" }
  ];

  return (
    <section className="bg-black text-white relative flex flex-col font-sans overflow-hidden">
      
      {/* Absolute Backdrop Visual Blur */}
      <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-amber-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-neutral-800/20 rounded-full blur-[100px] pointer-events-none" />

      {/* Cinematic Main Hero Area */}
      <div className="relative min-h-[640px] max-w-7xl mx-auto px-6 flex flex-col justify-center items-center lg:items-start text-center lg:text-left grid grid-cols-1 lg:grid-cols-12 gap-10 py-16">
        
        {/* Left Side: Elegant Text Details */}
        <div className="lg:col-span-7 flex flex-col justify-center select-none">
          
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-2 justify-center lg:justify-start text-amber-500 font-mono text-[10px] uppercase font-bold tracking-[0.25em] mb-4"
          >
            <Sparkles size={11} className="animate-spin duration-[4000] text-amber-400" />
            Exquisite Swiss Calibration
          </motion.div>

          <motion.h2 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-4xl sm:text-5xl lg:text-7xl font-sans font-extrabold tracking-tight text-white leading-none uppercase mb-6"
          >
            Timeless <br />
            <span className="bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-300 bg-clip-text text-transparent drop-shadow-sm font-black">
              Sophistication
            </span>
          </motion.h2>

          <motion.p 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-neutral-400 text-xs sm:text-sm leading-relaxed max-w-lg mb-8 font-light"
          >
            VEYN-X is the ultimate boutique for premium watches. We specialize in curating legendary mechanical timepieces from global masters. Experience mechanical poetry, meticulously refined for the modern connoisseur.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4"
          >
            <button 
              onClick={onExploreClick}
              className="bg-gradient-to-br from-amber-600 to-yellow-500 text-black hover:brightness-110 px-8 py-3.5 text-xs font-black tracking-widest uppercase rounded shadow-lg shadow-amber-500/10 cursor-pointer transition-all duration-300"
            >
              Explore Collections
            </button>
            <button 
              onClick={() => {
                const element = document.getElementById('categories-section');
                element?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="flex items-center gap-2 border border-neutral-800 hover:border-amber-500/20 px-6 py-3.5 text-xs font-semibold tracking-widest uppercase rounded cursor-pointer transition-all text-neutral-300"
            >
              Browse Categories
              <ArrowDown size={12} className="text-amber-500" />
            </button>
          </motion.div>
        </div>

        {/* Right Side: Hero Watch Graphic Presentation */}
        <div className="lg:col-span-5 flex justify-center items-center relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, type: "spring" }}
            className="relative w-72 h-72 sm:w-96 sm:h-96 flex items-center justify-center"
          >
            {/* Elegant Spinning Dial Background */}
            <div className="absolute inset-0 rounded-full border border-dashed border-amber-500/10 animate-[spin_100s_linear_infinite]" />
            <div className="absolute inset-4 rounded-full border border-neutral-900 border-t-amber-500/30 animate-[spin_15s_linear_infinite]" />
            <div className="absolute inset-16 rounded-full bg-neutral-900/30" />

            {/* Premium Gold Frame Image */}
            <div className="relative w-64 h-64 sm:w-80 sm:h-80 rounded-full overflow-hidden border border-amber-500/20 p-2 shadow-2xl shadow-amber-500/5">
              <img 
                src="https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=700&q=80" 
                alt="Luxury Watch Face Frame" 
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover rounded-full filter contrast-125 brightness-95"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/20" />
              
              {/* Floating specifications label */}
              <div className="absolute bottom-6 inset-x-6 bg-black/80 border border-amber-500/20 text-center py-2 px-3 rounded shadow-lg backdrop-blur-sm">
                <span className="block text-[8px] font-mono tracking-widest text-amber-400 uppercase">VEYN-X SPECIAL RESERVE</span>
                <span className="block text-xs font-bold text-white uppercase mt-0.5">Calibre 3235 Chrono</span>
              </div>
            </div>
          </motion.div>
        </div>

      </div>

      {/* Category Section Nav Grid */}
      <section id="categories-section" className="bg-neutral-950 py-16 border-t border-neutral-900">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 text-center md:text-left gap-4">
            <div>
              <p className="text-[10px] font-mono tracking-[0.2em] text-amber-500 uppercase">Private Collections</p>
              <h3 className="text-2xl font-black text-white uppercase mt-1 tracking-wider">Select Your Prestige</h3>
            </div>
            <p className="text-xs text-neutral-500 max-w-sm md:text-right leading-relaxed font-light">
              We separate our boutique watch vault into four dedicated ateliers design-matched for specific lifestyles.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((cat, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -6 }}
                onClick={() => onCategoryFilter(cat.name)}
                className="group relative h-80 rounded overflow-hidden cursor-pointer border border-neutral-900 bg-neutral-900/50 flex flex-col justify-end p-5 transition-all duration-300 hover:border-amber-500/20"
              >
                {/* Background Image of Category */}
                <div className="absolute inset-0 z-0">
                  <img 
                    src={cat.bg} 
                    alt={cat.name} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 filter brightness-75 contrast-110" 
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent" />
                </div>

                <div className="relative z-10">
                  <span className="text-[8px] font-mono tracking-widest text-amber-400 uppercase">{cat.subtitle}</span>
                  <div className="flex items-center justify-between mt-1.5">
                    <h4 className="text-base font-bold text-white uppercase group-hover:text-amber-300 transition-colors">{cat.name}</h4>
                    <ChevronRight size={16} className="text-neutral-500 group-hover:text-amber-400 group-hover:translate-x-1 transition-all" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

        </div>
      </section>

    </section>
  );
}
