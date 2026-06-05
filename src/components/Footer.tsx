import React from 'react';
import { Mail, Phone, ShieldCheck, Truck, RotateCcw, Award } from 'lucide-react';

interface FooterProps {
  onOpenPolicy: (type: 'shipping' | 'refund' | 'about' | 'contact') => void;
}

export default function Footer({ onOpenPolicy }: FooterProps) {
  return (
    <footer className="bg-neutral-950 border-t border-neutral-800 text-neutral-400 text-sm font-sans relative">
      {/* Decorative Gold Border Line */}
      <div className="h-[2px] bg-gradient-to-r from-transparent via-amber-500/50 to-transparent" />

      {/* Trust Badges Bar */}
      <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-2 lg:grid-cols-4 gap-6 border-b border-neutral-900">
        <div className="col-span-1 flex items-start gap-3">
          <ShieldCheck className="text-amber-500 shrink-0" size={24} />
          <div>
            <h5 className="text-white font-medium text-xs tracking-wider uppercase mb-1">100% Authentic</h5>
            <p className="text-xs text-neutral-500">Every luxury timepiece comes with an official VEYN-X certification and serial tracking.</p>
          </div>
        </div>
        <div className="col-span-1 flex items-start gap-3">
          <Truck className="text-amber-500 shrink-0" size={24} />
          <div>
            <h5 className="text-white font-medium text-xs tracking-wider uppercase mb-1">Insured Delivery</h5>
            <p className="text-xs text-neutral-500">Complimentary armored, fully insured transit globally to your front door.</p>
          </div>
        </div>
        <div className="col-span-1 flex items-start gap-3">
          <RotateCcw className="text-amber-500 shrink-0" size={24} />
          <div>
            <h5 className="text-white font-medium text-xs tracking-wider uppercase mb-1">30-Day Escrow Returns</h5>
            <p className="text-xs text-neutral-500">Your funds are protected. Effortless exchange on undamaged security-sealed packaging.</p>
          </div>
        </div>
        <div className="col-span-1 flex items-start gap-3">
          <Award className="text-amber-500 shrink-0" size={24} />
          <div>
            <h5 className="text-white font-medium text-xs tracking-wider uppercase mb-1">5-Year Global warranty</h5>
            <p className="text-xs text-neutral-500">Bespoke technical servicing on movements, calibrations, and seals.</p>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-12 gap-10">
        {/* Brand Core Column */}
        <div className="md:col-span-5">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl font-black tracking-widest text-white font-sans">
              VEYN<span className="text-amber-500">-</span>X
            </span>
            <span className="text-xs tracking-widest text-amber-500/80 uppercase font-mono border border-amber-500/20 px-1.5 py-0.5 rounded">SHOP</span>
          </div>
          <p className="text-xs text-neutral-500 leading-relaxed max-w-sm mb-6">
            Establishing the benchmark for modern watch collecting. Providing private collectors premium access to highly sought-after reference references under strict verification guidelines.
          </p>
          <div className="flex flex-col gap-2">
            <a href="tel:03715690160" className="flex items-center gap-2 text-xs text-neutral-300 hover:text-amber-400 transition-colors w-max">
              <Phone size={14} className="text-amber-500" />
              03715690160
            </a>
            <a href="mailto:uk707357@gmail.com" className="flex items-center gap-2 text-xs text-neutral-300 hover:text-amber-400 transition-colors w-max">
              <Mail size={14} className="text-amber-500" />
              uk707357@gmail.com
            </a>
          </div>
        </div>

        {/* Categories Link Catalog */}
        <div className="md:col-span-3">
          <h4 className="text-xs font-semibold tracking-widest text-white uppercase mb-5">Salon Categories</h4>
          <ul className="space-y-3 text-xs">
            <li><span className="hover:text-amber-400 cursor-pointer transition-colors block">Men's Watches</span></li>
            <li><span className="hover:text-amber-400 cursor-pointer transition-colors block">Women's Watches</span></li>
            <li><span className="hover:text-amber-400 cursor-pointer transition-colors block">Couple Watches</span></li>
            <li><span className="hover:text-amber-400 cursor-pointer transition-colors block">Premium Collection</span></li>
          </ul>
        </div>

        {/* Customer Support & Policies */}
        <div className="md:col-span-4">
          <h4 className="text-xs font-semibold tracking-widest text-white uppercase mb-5">Private Salon Services</h4>
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="flex flex-col space-y-3">
              <button onClick={() => onOpenPolicy('about')} className="text-left hover:text-amber-300 transition-colors cursor-pointer block">
                About Our Atelier
              </button>
              <button onClick={() => onOpenPolicy('contact')} className="text-left hover:text-amber-300 transition-colors cursor-pointer block">
                Contact Boutique
              </button>
            </div>
            <div className="flex flex-col space-y-3">
              <button onClick={() => onOpenPolicy('shipping')} className="text-left hover:text-amber-300 transition-colors cursor-pointer block">
                Shipping Policy
              </button>
              <button onClick={() => onOpenPolicy('refund')} className="text-left hover:text-amber-300 transition-colors cursor-pointer block">
                Return & Refund Policy
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Copyright Disclaimer */}
      <div className="bg-black py-6 border-t border-neutral-900/60 text-center text-[11px] text-neutral-600 font-mono tracking-wider">
        <p>© {new Date().getFullYear()} VEYN-XSHOP LUXURY ATELIER. ALL RIGHTS RESERVED. ALL WATCH DESIGNS BELONG TO THEIR RESPECTIVE TRADEMARK OWNERS.</p>
        <p className="text-[9px] text-neutral-700 mt-1">SECURE PAYMENT AND INSURED CARGO WITH ZERO EXPOSED API KEY CHRONOLOGY.</p>
      </div>
    </footer>
  );
}
