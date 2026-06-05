import React, { useState } from 'react';
import { Review } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Star, MessageSquareCode, Calendar, CalendarDays, ExternalLink, SlidersHorizontal, Image, X } from 'lucide-react';

interface CustomerReviewsProps {
  reviews: Review[];
}

export default function CustomerReviews({ reviews }: CustomerReviewsProps) {
  const [filterType, setFilterType] = useState<'recent' | 'highest'>('recent');
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  // Sorting logic based on selected filter
  const sortedReviews = [...reviews].sort((a, b) => {
    if (filterType === 'highest') {
      const ratingDiff = b.rating - a.rating;
      if (ratingDiff !== 0) return ratingDiff;
    }
    // Fallback to date
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <section className="bg-black text-white py-16 px-6 min-h-screen select-none font-sans relative">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-neutral-900/40 via-black to-black pointer-events-none" />
      
      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Elite Page Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-neutral-950/80 border border-amber-500/20 rounded-full text-[10px] font-mono text-amber-500 uppercase tracking-[0.2em] mb-4">
            <MessageSquareCode size={11} className="text-amber-500" />
            Verified Customer Sentiment
          </div>
          <h2 className="text-4xl md:text-5xl font-black uppercase text-white tracking-wider">
            REVIEWS <span className="text-amber-500">&</span> VERIFICATION
          </h2>
          <div className="h-[2px] w-24 bg-gradient-to-r from-transparent via-amber-500 to-transparent mx-auto mt-4 mb-2" />
          <p className="text-neutral-400 text-xs tracking-widest max-w-xl mx-auto font-light leading-relaxed">
            Real order proofs, direct WhatsApp communication threads, and feedback certified by our Swiss-grade concierge desk.
          </p>
        </div>

        {/* Filter Controls Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-neutral-900 pb-6 mb-10 text-xs">
          <div className="flex items-center gap-2 text-neutral-400 font-mono">
            <SlidersHorizontal size={13} className="text-amber-500" />
            <span>Found {reviews.length} authenticated reference logs</span>
          </div>

          <div className="flex gap-2.5">
            <button
              onClick={() => setFilterType('recent')}
              className={`px-4 py-2 rounded text-[10px] font-bold font-mono uppercase tracking-widest border transition-all cursor-pointer ${
                filterType === 'recent'
                  ? 'border-amber-500 text-amber-400 bg-amber-500/5'
                  : 'border-neutral-900 text-neutral-500 hover:text-neutral-300 hover:border-neutral-800'
              }`}
            >
              Most Recent
            </button>
            <button
              onClick={() => setFilterType('highest')}
              className={`px-4 py-2 rounded text-[10px] font-bold font-mono uppercase tracking-widest border transition-all cursor-pointer ${
                filterType === 'highest'
                  ? 'border-amber-500 text-amber-400 bg-amber-500/5'
                  : 'border-neutral-900 text-neutral-500 hover:text-neutral-300 hover:border-neutral-800'
              }`}
            >
              Highest Rating
            </button>
          </div>
        </div>

        {/* Reviews Grid Layout */}
        {sortedReviews.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-neutral-900 rounded bg-neutral-950/20">
            <p className="text-sm text-neutral-500 font-mono uppercase tracking-widest">No verified customer logs registered yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {sortedReviews.map((rev) => (
              <motion.div
                key={rev.id}
                layoutId={`review_card_${rev.id}`}
                className="bg-neutral-950 border border-neutral-900 rounded-lg p-6 flex flex-col justify-between hover:border-amber-500/25 transition-all duration-300 group hover:-translate-y-1 relative"
              >
                {/* Visual Accent */}
                <div className="absolute top-0 left-6 right-6 h-[1.5px] bg-gradient-to-r from-transparent via-amber-500/10 to-transparent group-hover:via-amber-500/40 transition-all duration-500" />

                <div>
                  {/* Rating Stars and Date Header */}
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={13}
                          className={`${
                            i < rev.rating
                              ? 'fill-amber-500 text-amber-500 filter drop-shadow-[0_0_2px_rgba(245,158,11,0.2)]'
                              : 'text-neutral-800'
                          }`}
                        />
                      ))}
                    </div>
                    
                    <span className="flex items-center gap-1 text-[10px] font-mono text-neutral-600">
                      <CalendarDays size={10} />
                      {new Date(rev.createdAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>

                  {/* Watch Association Tag */}
                  {rev.watchName && (
                    <div className="mb-3 text-[9px] font-mono tracking-widest uppercase text-amber-500/70 bg-amber-500/5 border border-amber-500/15 rounded px-2 py-0.5 inline-block">
                      Reference: {rev.watchName}
                    </div>
                  )}

                  {/* Review text */}
                  <p className="text-neutral-300 text-xs leading-relaxed italic font-light mb-6">
                    "{rev.comment}"
                  </p>
                </div>

                {/* Verification block and Uploader metadata */}
                <div className="border-t border-neutral-900/60 pt-4 mt-2">
                  <div className="flex items-center justify-between gap-3 text-xs mb-3">
                    <div>
                      <span className="block text-[10px] text-neutral-500 font-mono leading-none">Reviewer</span>
                      <strong className="text-white font-extrabold uppercase tracking-wide text-[11px] block mt-1">
                        {rev.userName}
                      </strong>
                    </div>

                    <div className="text-right">
                      <span className="bg-emerald-950/30 text-emerald-400 border border-emerald-500/10 rounded font-mono text-[8px] px-1.5 py-0.5 uppercase font-bold tracking-wider">
                        Verified Order
                      </span>
                    </div>
                  </div>

                  {/* Drag Screenshot Container / WhatsApp Image Proof */}
                  {rev.screenshotUrl && (
                    <div 
                      onClick={() => setLightboxImage(rev.screenshotUrl)}
                      className="relative h-28 rounded border border-neutral-900 bg-neutral-900/20 overflow-hidden cursor-pointer group/img"
                    >
                      <img 
                        src={rev.screenshotUrl} 
                        alt="WhatsApp verification proof" 
                        className="w-full h-full object-cover transition-transform duration-500 group-hover/img:scale-105"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center gap-1.5">
                        <Image size={14} className="text-amber-500" />
                        <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-widest">
                          Zoom Proof Log
                        </span>
                        <ExternalLink size={10} className="text-amber-500" />
                      </div>
                      <div className="absolute bottom-2 left-2 px-1.5 py-0.5 bg-black/80 border border-neutral-800 rounded font-mono text-[8px] text-neutral-400 uppercase tracking-wider flex items-center gap-1">
                        <Image size={8} /> Evidence Proof Screenshot
                      </div>
                    </div>
                  )}
                </div>

              </motion.div>
            ))}
          </div>
        )}

      </div>

      {/* Luxury Immersive Image Zoom Modal Lightbox */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxImage(null)}
            className="fixed inset-0 bg-black/95 z-[100] flex items-center justify-center p-4 backdrop-blur-sm cursor-zoom-out"
          >
            <button 
              onClick={() => setLightboxImage(null)}
              className="absolute top-6 right-6 text-white hover:text-amber-500 cursor-pointer p-2 transition-colors border border-neutral-800 roundedbg-black"
            >
              <X size={20} />
            </button>
            
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-3xl w-full max-h-[85vh] bg-neutral-950 border border-neutral-800 rounded overflow-hidden shadow-2xl relative flex flex-col justify-between"
            >
              <div className="bg-neutral-900/50 p-3 border-b border-neutral-800 flex justify-between items-center px-4">
                <span className="text-[10px] font-mono text-amber-500 uppercase tracking-widest">
                  VEYN-X WhatsApp Concierge Proof Verification
                </span>
                <span className="text-[9px] font-mono text-neutral-500 uppercase">
                  Double-audited transaction capture
                </span>
              </div>
              <div className="p-4 flex justify-center bg-black overflow-y-auto">
                <img 
                  src={lightboxImage} 
                  alt="Verified ledger capture" 
                  className="max-h-[70vh] rounded object-contain border border-neutral-800"
                  referrerPolicy="no-referrer"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
