import React, { useState } from 'react';
import { MessageSquare, ArrowRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function WhatsAppButton() {
  const [isOpen, setIsOpen] = useState(false);
  const phoneNumber = "03715690160"; // Brand Contact Phone
  const defaultMessage = "Hello VEYN-XShop, I am interested in inquiring about your premium luxury watch collection. Could you guide me on the boutique availability?";

  const handleChatRedirect = () => {
    const encoded = encodeURIComponent(defaultMessage);
    window.open(`https://wa.me/${phoneNumber}?text=${encoded}`, '_blank');
  };

  return (
    <div className="fixed bottom-6 right-6 z-40 font-sans">
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 15, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.95 }}
            className="mb-4 w-72 bg-neutral-900 border border-amber-500/30 rounded-lg shadow-2xl p-4 text-white overflow-hidden"
          >
            {/* Elegant Header Accent */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-600" />
            
            <div className="flex justify-between items-start mb-3">
              <div>
                <h4 className="text-sm font-semibold tracking-wide text-amber-400">VEYN-X Salon Concierge</h4>
                <p className="text-xs text-neutral-400">Direct Live Chat Assistance</p>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="text-neutral-500 hover:text-white transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            
            <p className="text-xs text-neutral-300 leading-relaxed mb-4">
              Inquire about specialized order configurations, VIP shipping, or stock adjustments instantly.
            </p>
            
            <button
              onClick={handleChatRedirect}
              className="w-full flex items-center justify-between bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold py-2.5 px-3 rounded transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <MessageSquare size={14} />
                Connect on WhatsApp
              </span>
              <ArrowRight size={12} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="w-14 h-14 bg-gradient-to-br from-amber-600 to-yellow-500 text-black rounded-full flex items-center justify-center shadow-xl cursor-pointer"
        style={{ boxShadow: "0 0 20px rgba(245, 158, 11, 0.4)" }}
      >
        <MessageSquare size={24} className="text-neutral-950 animate-pulse" />
      </motion.button>
    </div>
  );
}
