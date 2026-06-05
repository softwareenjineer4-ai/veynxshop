import React, { useState, useEffect } from 'react';
import { X, Star, Sparkles, MessageSquare, ShieldCheck, Mail, Calendar } from 'lucide-react';
import { Watch, Review } from '../types';
import { dbService } from '../firebase';
import { motion, AnimatePresence } from 'motion/react';

interface ProductDetailModalProps {
  watch: Watch | null;
  onClose: () => void;
  onAddToCart: (watch: Watch) => void;
  onInstantBuy: (watch: Watch) => void;
  user: any;
  onOpenLogin: () => void;
}

export default function ProductDetailModal({
  watch,
  onClose,
  onAddToCart,
  onInstantBuy,
  user,
  onOpenLogin
}: ProductDetailModalProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<'specifications' | 'reviews'>('specifications');

  useEffect(() => {
    if (watch) {
      loadReviews();
    }
  }, [watch]);

  const loadReviews = async () => {
    if (!watch) return;
    try {
      const list = await dbService.getReviews(watch.id);
      setReviews(list);
    } catch (e) {
      console.error("Failed loading watch reviews", e);
    }
  };

  if (!watch) return null;

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onOpenLogin();
      return;
    }
    if (!newComment.trim()) return;

    setIsSubmitting(true);
    try {
      await dbService.addReview({
        watchId: watch.id,
        watchName: watch.name,
        userName: user.displayName || "Anonymous Connoisseur",
        rating: newRating,
        comment: newComment,
        screenshotUrl: "",
        createdAt: new Date().toISOString()
      });
      setNewComment("");
      setNewRating(5);
      await loadReviews();
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const avgRating = reviews.length > 0 
    ? parseFloat((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1))
    : 5.0;

  const specifications = [
    { label: "Reference Calibre", value: watch.movement },
    { label: "Case Diameter", value: watch.caseSize },
    { label: "Water Resistance depth", value: watch.waterResistance },
    { label: "Strap / Bracelet", value: watch.strapMaterial },
    { label: "Reserve Certification", value: "Superlative Chronometer (COSC)" },
    { label: "Jewels", value: "31 Rubies" }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md font-sans">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative w-full max-w-4xl bg-neutral-950 border border-neutral-800 rounded shadow-2xl overflow-hidden text-white flex flex-col max-h-[90vh]"
      >
        {/* Top Gold strip */}
        <div className="h-[3px] bg-gradient-to-r from-amber-600 via-yellow-400 to-amber-600" />

        {/* Close Button Trigger */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-1.5 rounded-full bg-neutral-900 border border-neutral-800 hover:border-amber-500/20 text-neutral-400 hover:text-white transition-colors cursor-pointer"
        >
          <X size={18} />
        </button>

        {/* Modal Scroll Content */}
        <div className="overflow-y-auto p-6 md:p-8">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            
            {/* Left Column: Premium Watch Images Carousel */}
            <div>
              <div className="relative pt-[100%] rounded overflow-hidden border border-neutral-900 bg-neutral-900">
                <img 
                  src={watch.imageUrl} 
                  alt={watch.name} 
                  className="absolute inset-0 w-full h-full object-cover filter contrast-125 brightness-95"
                  referrerPolicy="no-referrer"
                />
                
                {/* Visual badge */}
                <span className="absolute bottom-4 left-4 bg-black/80 border border-amber-500/25 text-[9px] font-mono tracking-widest text-amber-400 uppercase py-1 px-2 rounded backdrop-blur-sm">
                  VEYN-X ATELIER CERTIFIED
                </span>
              </div>
              
              <div className="mt-4 flex gap-3 text-xs justify-center text-neutral-500">
                <span className="flex items-center gap-1"><ShieldCheck size={14} className="text-amber-500" /> Swiss Assembled</span>
                <span className="text-neutral-700">|</span>
                <span>Calibrated in Geneve</span>
              </div>
            </div>

            {/* Right Column: Watch details and specs */}
            <div className="flex flex-col">
              
              {/* Category & Badge */}
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-mono uppercase tracking-[0.15em] text-amber-500">
                  {watch.category}
                </span>
                <span className="text-[9px] bg-neutral-900 border border-neutral-800 text-neutral-400 px-1.5 py-0.5 uppercase tracking-widest">
                  Ref: #{watch.id.substring(0, 8)}
                </span>
              </div>

              <h2 className="text-2xl font-black tracking-wide uppercase text-white mb-2 leading-tight">
                {watch.name}
              </h2>

              {/* Stars Overview */}
              <div className="flex items-center gap-2 mb-4">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      size={14} 
                      className={i < Math.round(avgRating) ? "fill-amber-500 text-amber-500" : "text-neutral-700"} 
                    />
                  ))}
                </div>
                <span className="text-xs font-bold text-neutral-300 font-mono">
                  {avgRating.toFixed(1)} / 5.0
                </span>
                <span className="text-neutral-700 text-xs">|</span>
                <span className="text-neutral-500 text-xs font-mono">{reviews.length} Collector Reviews</span>
              </div>

              {/* Price Tag & Stock */}
              <div className="p-4 bg-neutral-900/50 border border-neutral-900 rounded mb-6 flex justify-between items-center text-white">
                <div>
                  <span className="block text-[10px] font-mono text-neutral-500 uppercase tracking-widest leading-none mb-1.5">Direct Boutique Price</span>
                  <span className="text-2xl font-black text-amber-400 font-mono tracking-tight">
                    Rs. {watch.price.toLocaleString()}
                  </span>
                </div>
                <div className="text-right">
                  <span className="block text-[9px] font-mono text-neutral-500 uppercase tracking-widest leading-none mb-1">Vault Inventory</span>
                  <span className={`text-xs font-mono border ${watch.stock > 0 ? "border-emerald-500/20 text-emerald-400 bg-emerald-950/20" : "border-red-500/20 text-red-400 bg-red-950/20"} px-2 py-0.5 rounded uppercase font-bold`}>
                    {watch.stock > 0 ? `${watch.stock} Units In Stock` : "Unavailable"}
                  </span>
                </div>
              </div>

              {/* Watch Description */}
              <p className="text-neutral-400 text-xs leading-relaxed mb-6 font-light">
                {watch.description}
              </p>

              {/* Specifications Menu Tab / Reviews Toggle */}
              <div className="flex border-b border-neutral-900 gap-6 text-xs mb-4 font-mono uppercase tracking-widest">
                <button
                  onClick={() => setActiveTab('specifications')}
                  className={`pb-2 transition-all font-bold cursor-pointer ${activeTab === 'specifications' ? 'text-amber-400 border-b-2 border-amber-500' : 'text-neutral-500 hover:text-white'}`}
                >
                  Technical Specs
                </button>
                <button
                  onClick={() => setActiveTab('reviews')}
                  className={`pb-2 transition-all font-bold cursor-pointer ${activeTab === 'reviews' ? 'text-amber-400 border-b-2 border-amber-500' : 'text-neutral-500 hover:text-white'}`}
                >
                  Client Reviews ({reviews.length})
                </button>
              </div>

              {activeTab === 'specifications' ? (
                /* Specifications list */
                <div className="grid grid-cols-2 gap-y-3 gap-x-4 mb-6">
                  {specifications.map((spec, i) => (
                    <div key={i} className="border-b border-neutral-900/40 pb-2">
                      <span className="block text-[9px] font-mono uppercase tracking-widest text-neutral-500 mb-0.5">{spec.label}</span>
                      <span className="text-xs font-semibold text-neutral-200">{spec.value || "Not Specified"}</span>
                    </div>
                  ))}
                </div>
              ) : (
                /* Interactive reviews list */
                <div className="mb-6 flex flex-col">
                  {/* Reviews timeline list, scrollable */}
                  <div className="max-h-52 overflow-y-auto space-y-3.5 pr-2 mb-4">
                    {reviews.length === 0 ? (
                      <p className="text-xs text-neutral-500 italic py-2 text-center">Be the first luxury collector to verify the craft of this reference timepiece.</p>
                    ) : (
                      reviews.map((rev) => (
                        <div key={rev.id} className="bg-neutral-900/20 border border-neutral-900 rounded p-3 text-white">
                          <div className="flex justify-between items-start gap-2 mb-1.5">
                            <span className="font-bold text-xs text-amber-400">{rev.userName}</span>
                            <div className="flex items-center gap-0.5 text-amber-500">
                              {[...Array(5)].map((_, rIdx) => (
                                <Star 
                                  key={rIdx} 
                                  size={10} 
                                  className={rIdx < rev.rating ? "fill-amber-500 text-amber-500" : "text-neutral-800"} 
                                />
                              ))}
                            </div>
                          </div>
                          <p className="text-xs text-neutral-400 leading-relaxed font-light">{rev.comment}</p>
                          <span className="block text-[9px] text-neutral-600 font-mono mt-2 flex items-center gap-1">
                            <Calendar size={10} />
                            Verified Customer Review
                          </span>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Add Review input block */}
                  <div className="bg-neutral-900/30 border border-neutral-900 rounded p-4">
                    {user ? (
                      <form onSubmit={handleAddReview} className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white uppercase tracking-wider">Leave Collector Notes</span>
                          
                          {/* Rating selector stars */}
                          <div className="flex items-center gap-1 text-amber-500">
                            {[...Array(5)].map((_, i) => (
                              <button
                                key={i}
                                type="button"
                                onClick={() => setNewRating(i + 1)}
                                className="p-0.5 cursor-pointer"
                              >
                                <Star 
                                  size={14} 
                                  className={i < newRating ? "fill-amber-500 text-amber-500" : "text-neutral-700 hover:text-amber-400"} 
                                />
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Write your verification comment details..."
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            className="flex-1 bg-black border border-neutral-800 focus:border-amber-500/30 rounded py-2 px-3 text-xs text-white placeholder-neutral-600 focus:outline-none"
                          />
                          <button
                            type="submit"
                            disabled={isSubmitting}
                            className="bg-amber-600 hover:bg-amber-500 text-black font-extrabold text-[10px] uppercase tracking-widest px-4 rounded transition-colors cursor-pointer"
                          >
                            Submit
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="text-center py-2">
                        <p className="text-xs text-neutral-500 mb-2 leading-relaxed">Please sign-in with your secure Google credentials or click Member Guest login to post custom reviews on luxury watches.</p>
                        <button
                          type="button"
                          onClick={onOpenLogin}
                          className="bg-neutral-900 border border-neutral-800 text-amber-400 hover:bg-neutral-800 text-[10px] font-bold tracking-widest uppercase px-4 py-1.5 rounded transition-colors cursor-pointer"
                        >
                          Sign-In To Review
                        </button>
                      </div>
                    )}
                  </div>

                </div>
              )}

              {/* Main Actions layout */}
              <div className="grid grid-cols-2 gap-3 mt-auto pt-4 border-t border-neutral-900 select-none">
                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(watch);
                    onClose();
                  }}
                  disabled={watch.stock <= 0}
                  className="w-full bg-neutral-905 border border-amber-500/30 hover:bg-amber-500/10 text-white font-extrabold text-xs tracking-wider uppercase py-3 rounded cursor-pointer transition-colors"
                >
                  ADD TO VAULT BAG
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onInstantBuy(watch);
                    onClose();
                  }}
                  disabled={watch.stock <= 0}
                  className="w-full bg-gradient-to-r from-amber-600 to-yellow-500 text-black font-black text-xs tracking-wider uppercase py-3 rounded cursor-pointer transition-colors hover:brightness-110"
                >
                  SECURE SECURE BUY NOW
                </button>
              </div>

            </div>

          </div>

        </div>

      </motion.div>
    </div>
  );
}
