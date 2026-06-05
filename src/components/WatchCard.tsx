import React from 'react';
import { Eye, ShoppingBag, Heart, Star, Sparkles } from 'lucide-react';
import { Watch, Review } from '../types';
import { motion } from 'motion/react';

interface WatchCardProps {
  key?: string | number;
  watch: Watch;
  onViewDetails: (watch: Watch) => void;
  onAddToCart: (watch: Watch) => void;
  onInstantBuy: (watch: Watch) => void;
  onToggleWishlist: (watch: Watch) => void;
  isWishlisted: boolean;
  reviews: Review[];
}

export default function WatchCard({
  watch,
  onViewDetails,
  onAddToCart,
  onInstantBuy,
  onToggleWishlist,
  isWishlisted,
  reviews
}: WatchCardProps) {
  
  // Calculate average rating based on reviews
  const productReviews = reviews.filter(rev => rev.watchId === watch.id);
  const avgRating = productReviews.length > 0 
    ? parseFloat((productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length).toFixed(1))
    : 5.0; // Default to 5.0 for premium look!

  const hasStock = watch.stock > 0;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
      className="bg-neutral-950 border border-neutral-900 rounded overflow-hidden flex flex-col h-full group relative hover:border-amber-500/25 transition-all text-white font-sans"
    >
      
      {/* Absolute Badges or Tags */}
      <div className="absolute top-3 left-3 z-20 flex flex-col gap-1.5 pointer-events-none">
        {watch.isNewArrival && (
          <span className="flex items-center gap-1 bg-amber-600 text-black text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded shadow">
            <Sparkles size={8} />
            New
          </span>
        )}
        {watch.isBestSeller && (
          <span className="bg-black/80 text-amber-400 border border-amber-500/30 text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded shadow backdrop-blur-sm">
            Best Seller
          </span>
        )}
        {!hasStock && (
          <span className="bg-red-950/90 text-red-400 border border-red-500/30 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded shadow backdrop-blur-sm">
            Vault Out
          </span>
        )}
      </div>

      {/* Wishlist toggle anchor */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggleWishlist(watch);
        }}
        className="absolute top-3 right-3 z-30 p-1.5 rounded-full bg-black/50 border border-neutral-800/60 hover:bg-black/80 hover:border-amber-500/30 transition-all text-neutral-300 hover:text-amber-400 cursor-pointer"
        title={isWishlisted ? "Remove from Vault wishlist" : "Add to Vault wishlist"}
      >
        <Heart size={14} className={isWishlisted ? "fill-amber-500 text-amber-500" : ""} />
      </button>

      {/* Watch Media container */}
      <div 
        onClick={() => onViewDetails(watch)} 
        className="relative pt-[100%] bg-neutral-900/40 overflow-hidden cursor-pointer"
      >
        <img
          src={watch.imageUrl}
          alt={watch.name}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 filter brightness-95"
          referrerPolicy="no-referrer"
        />
        {/* Subtle hover reveal overlays */}
        <div className="absolute inset-0 bg-neutral-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
          <span className="bg-black/90 text-white text-[10px] font-semibold uppercase tracking-widest px-3 py-1.5 rounded border border-amber-500/20 hover:bg-neutral-950 transition-all shadow-xl flex items-center gap-1">
            <Eye size={12} />
            Inspect
          </span>
        </div>
      </div>

      {/* Watch metadata & actions */}
      <div className="p-4 flex flex-col flex-1 justify-between">
        <div onClick={() => onViewDetails(watch)} className="cursor-pointer">
          
          {/* Category & Ratings stars */}
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[10px] font-mono uppercase tracking-wider text-amber-500/70">{watch.category}</span>
            
            <div className="flex items-center gap-1">
              <Star size={11} className="fill-amber-500 text-amber-500" />
              <span className="text-[10px] font-bold text-neutral-300 font-mono">{avgRating.toFixed(1)}</span>
            </div>
          </div>

          <h4 className="font-bold text-sm tracking-wide text-white uppercase group-hover:text-amber-400 transition-colors line-clamp-1 mb-1">
            {watch.name}
          </h4>
          <p className="text-xs text-neutral-400 line-clamp-2 leading-relaxed mb-3.5 font-light">
            {watch.description}
          </p>
        </div>

        <div>
          {/* Price & stock */}
          <div className="flex items-baseline justify-between mb-4 mt-1 border-t border-dashed border-neutral-900 pt-3">
            <div className="flex flex-col">
              <span className="text-[9px] font-mono text-neutral-500 uppercase tracking-widest">Boutique Price</span>
              <span className="text-md font-extrabold text-amber-400 font-mono tracking-tight">
                Rs. {watch.price.toLocaleString()}
              </span>
            </div>
            <div className="text-right">
              <span className="block text-[8px] font-mono text-neutral-500 uppercase tracking-widest">Vault Status</span>
              <span className={`text-[10px] font-mono ${watch.stock > 3 ? 'text-neutral-400' : watch.stock > 0 ? 'text-amber-500 animate-pulse' : 'text-neutral-600'}`}>
                {watch.stock > 3 ? `${watch.stock} In Vault` : watch.stock > 0 ? `Only ${watch.stock} Left` : 'Sold Out'}
              </span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              onClick={() => onAddToCart(watch)}
              disabled={!hasStock}
              className={`py-2 px-2.5 rounded font-semibold tracking-wider text-[10px] uppercase cursor-pointer transition-colors flex items-center justify-center gap-1.5 border ${
                hasStock 
                ? 'border-neutral-800 bg-neutral-900 hover:bg-neutral-800 text-white hover:border-amber-500/20' 
                : 'border-neutral-950 bg-neutral-950 text-neutral-600 cursor-not-allowed'
              }`}
            >
              <ShoppingBag size={12} />
              Add Bag
            </button>
            <button
              onClick={() => onInstantBuy(watch)}
              disabled={!hasStock}
              className={`py-2 px-2 rounded font-bold tracking-wider text-[10px] uppercase cursor-pointer transition-colors ${
                hasStock 
                ? 'bg-gradient-to-r from-amber-600 to-yellow-500 hover:brightness-110 text-neutral-950' 
                : 'bg-neutral-900 text-neutral-600 cursor-not-allowed'
              }`}
            >
              Buy Now
            </button>
          </div>
        </div>

      </div>

    </motion.div>
  );
}
