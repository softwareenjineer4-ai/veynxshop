import React, { useState } from 'react';
import { X, Trash2, ShieldCheck, ShoppingBag, Landmark, Truck, MessageSquare } from 'lucide-react';
import { CartItem, Order } from '../types';
import { dbService } from '../firebase';
import { motion, AnimatePresence } from 'motion/react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQty: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  user: any;
  onSuccessOrder: (orderId: string) => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  user,
  onSuccessOrder
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState(user?.displayName || "");
  const [customerEmail, setCustomerEmail] = useState(user?.email || "");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<Order['paymentMethod']>("WhatsApp Checkout");
  const [paymentNote, setPaymentNote] = useState("");
  const [isOrdering, setIsOrdering] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'checkout'>('cart');

  if (!isOpen) return null;

  const totalAmount = cart.reduce((total, item) => total + (item.watch.price * item.quantity), 0);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (!customerName || !customerPhone || !customerAddress) {
      alert("Please complete all requested delivery coordinates.");
      return;
    }

    setIsOrdering(true);
    try {
      const orderItems = cart.map(item => ({
        productId: item.watch.id,
        name: item.watch.name,
        quantity: item.quantity,
        price: item.watch.price,
        imageUrl: item.watch.imageUrl
      }));

      const newOrder: Omit<Order, 'id'> = {
        userId: user?.uid || "guest_user",
        customerName,
        customerEmail: customerEmail || "guest@veynx.com",
        customerPhone,
        customerAddress,
        items: orderItems,
        totalAmount,
        status: "pending",
        paymentMethod,
        paymentNote: paymentNote || "",
        createdAt: new Date().toISOString()
      };

      const created = await dbService.createOrder(newOrder);

      // Decrement stock levels in watches
      for (const item of cart) {
        const nextStock = Math.max(0, item.watch.stock - item.quantity);
        await dbService.updateWatch(item.watch.id, { stock: nextStock });
      }

      // If they requested WhatsApp checkout, open wa.me link directly!
      if (paymentMethod === "WhatsApp Checkout") {
        const itemLineDrafts = cart.map(item => `• ${item.watch.name} (Qty: ${item.quantity}) - Rs. ${(item.watch.price * item.quantity).toLocaleString()}`).join('\n');
        const whatsappMessage = `*VEYN-X ATELIER ORDER ID: ${created.id}*\n\n` +
          `Hello, I would like to dispatch the following luxury timepieces:\n` +
          `${itemLineDrafts}\n\n` +
          `*Total Amount:* Rs. ${totalAmount.toLocaleString()}\n` +
          `*Shipping Address:* ${customerAddress}\n` +
          `*Client Phone:* ${customerPhone}\n` +
          `*Client Name:* ${customerName}\n` +
          `*Payment Selected:* WhatsApp Concierge Dispatch\n\n` +
          `Please confirm availability and armored logistics schedules.`;
        
        const encoded = encodeURIComponent(whatsappMessage);
        window.open(`https://wa.me/03715690160?text=${encoded}`, '_blank');
      }

      onSuccessOrder(created.id);
      onClearCart();
      setCheckoutStep('cart');
      setCustomerPhone("");
      setCustomerAddress("");
      setPaymentNote("");
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsOrdering(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end font-sans">
      
      {/* Backdrop */}
      <div onClick={onClose} className="fixed inset-0 bg-black/60 backdrop-blur-sm" />

      {/* Side Content */}
      <motion.div 
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "tween", duration: 0.35 }}
        className="relative w-full max-w-md bg-neutral-950 border-l border-neutral-800 h-full flex flex-col justify-between text-white shadow-2xl z-20"
      >
        
        {/* Top bar strip */}
        <div className="h-[2px] bg-gradient-to-r from-amber-600 via-yellow-400 to-amber-600" />

        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-neutral-900 flex justify-between items-center bg-black/50">
          <div className="flex items-center gap-2">
            <ShoppingBag size={16} className="text-amber-500" />
            <h3 className="font-bold uppercase tracking-wider text-sm">
              {checkoutStep === 'cart' ? 'Vault Bag' : 'Delivery Coordinates'}
            </h3>
            <span className="text-[10px] bg-neutral-900 px-1.5 py-0.5 rounded font-mono text-neutral-400">
              {cart.length} items
            </span>
          </div>

          <button 
            onClick={onClose}
            className="p-1 rounded-full border border-neutral-900 hover:border-amber-500/20 text-neutral-400 hover:text-white cursor-pointer"
          >
            <X size={15} />
          </button>
        </div>

        {checkoutStep === 'cart' ? (
          /* Step 1: Cart Items List */
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center text-neutral-500">
                <ShoppingBag size={48} className="text-neutral-800 mb-4 animate-bounce" />
                <p className="text-xs font-mono uppercase tracking-widest text-neutral-500">Inventory Bag is empty</p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-6 border border-neutral-800 hover:border-amber-500/20 text-white text-[10px] font-bold uppercase py-2 px-4 rounded cursor-pointer"
                >
                  Return to Salon
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.watch.id} className="flex gap-3 bg-neutral-900/40 border border-neutral-905 p-3 rounded">
                  <img 
                    src={item.watch.imageUrl} 
                    alt={item.watch.name} 
                    className="w-16 h-16 object-cover rounded border border-neutral-800"
                    referrerPolicy="no-referrer"
                  />
                  
                  <div className="flex-1 min-w-0">
                    <h5 className="font-bold text-xs uppercase mb-0.5 tracking-wide text-white truncate">{item.watch.name}</h5>
                    <span className="block text-[9px] text-amber-500 font-mono leading-none mb-2">Rs. {item.watch.price.toLocaleString()}</span>
                    
                    {/* Qty and Trash row */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center bg-black border border-neutral-900 rounded select-none">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.watch.id, item.quantity - 1)}
                          className="px-2.5 py-0.5 text-xs font-bold text-neutral-500 hover:text-amber-500 cursor-pointer"
                        >
                          -
                        </button>
                        <span className="text-xs font-bold font-mono px-2 text-white">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.watch.id, item.quantity + 1)}
                          className="px-2.5 py-0.5 text-xs font-bold text-neutral-500 hover:text-amber-500 cursor-pointer text-right"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.watch.id)}
                        className="text-neutral-600 hover:text-red-400 p-1 cursor-pointer transition-colors"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>

                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          /* Step 2: Checkout Form details */
          <form onSubmit={handleSubmitOrder} className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
            
            <div className="space-y-3">
              <h4 className="text-[10px] font-mono tracking-widest text-amber-500 uppercase">1. Recipient Details</h4>
              <div>
                <label className="block text-[9px] font-mono text-neutral-400 uppercase tracking-wider mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="Alexander Vance"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded py-2 px-3 text-xs text-white focus:outline-none focus:border-amber-500/20"
                />
              </div>

              <div>
                <label className="block text-[9px] font-mono text-neutral-400 uppercase tracking-wider mb-1">Email Coordinates</label>
                <input
                  type="email"
                  required
                  placeholder="vance@heritage.com"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded py-2 px-3 text-xs text-white focus:outline-none focus:border-amber-500/20"
                />
              </div>

              <div>
                <label className="block text-[9px] font-mono text-neutral-400 uppercase tracking-wider mb-1">Active Contact Number (WhatsApp preferred)</label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. 03715690160"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded py-2 px-3 text-xs text-white focus:outline-none focus:border-amber-500/20"
                />
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <h4 className="text-[10px] font-mono tracking-widest text-amber-500 uppercase">2. Armored Secure Logistics Address</h4>
              <div>
                <label className="block text-[9px] font-mono text-neutral-400 uppercase tracking-wider mb-1">Full Secure Address</label>
                <textarea
                  required
                  rows={2}
                  placeholder="Street and house number, postal code, city, region..."
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded py-2 px-3 text-xs text-white focus:outline-none focus:border-amber-500/20 resize-none"
                />
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <h4 className="text-[10px] font-mono tracking-widest text-amber-500 uppercase">3. Vault Payment Gateways</h4>
              
              <div className="grid grid-cols-1 gap-2.5 text-xs">
                {/* Option 1: WhatsApp Checkout */}
                <label className={`flex items-center justify-between p-2.5 rounded border cursor-pointer select-none ${paymentMethod === 'WhatsApp Checkout' ? 'border-amber-500/30 bg-amber-500/5' : 'border-neutral-900 bg-neutral-900/20'}`}>
                  <div className="flex items-center gap-2">
                    <input 
                      type="radio" 
                      name="payment_opt" 
                      checked={paymentMethod === 'WhatsApp Checkout'} 
                      onChange={() => setPaymentMethod('WhatsApp Checkout')}
                      className="accent-amber-500"
                    />
                    <div className="flex flex-col">
                      <span className="font-bold text-white uppercase text-[10px]">WhatsApp Concierge Dispatch</span>
                      <span className="text-[9px] text-neutral-400">Pre-drafts Order Invoice To Official Number</span>
                    </div>
                  </div>
                  <MessageSquare size={14} className="text-emerald-500" />
                </label>

                {/* Option 2: Bank Transfer */}
                <label className={`flex items-center justify-between p-2.5 rounded border cursor-pointer select-none ${paymentMethod === 'Bank Transfer' ? 'border-amber-500/30 bg-amber-500/5' : 'border-neutral-900 bg-neutral-900/20'}`}>
                  <div className="flex items-center gap-2">
                    <input 
                      type="radio" 
                      name="payment_opt" 
                      checked={paymentMethod === 'Bank Transfer'} 
                      onChange={() => setPaymentMethod('Bank Transfer')}
                      className="accent-amber-500"
                    />
                    <div className="flex flex-col">
                      <span className="font-bold text-white uppercase text-[10px]">Direct Bank Wire</span>
                      <span className="text-[9px] text-neutral-400">Calibrate transfer matching checkout value</span>
                    </div>
                  </div>
                  <Landmark size={14} className="text-amber-500" />
                </label>

                {/* Option 3: Cash On Delivery */}
                <label className={`flex items-center justify-between p-2.5 rounded border cursor-pointer select-none ${paymentMethod === 'COD' ? 'border-amber-500/30 bg-amber-500/5' : 'border-neutral-900 bg-neutral-900/20'}`}>
                  <div className="flex items-center gap-2">
                    <input 
                      type="radio" 
                      name="payment_opt" 
                      checked={paymentMethod === 'COD'} 
                      onChange={() => setPaymentMethod('COD')}
                      className="accent-amber-500"
                    />
                    <div className="flex flex-col">
                      <span className="font-bold text-white uppercase text-[10px]">Cash On Armored Delivery</span>
                      <span className="text-[9px] text-neutral-400">Sette in-hand checkout with courier escort</span>
                    </div>
                  </div>
                  <Truck size={14} className="text-neutral-400" />
                </label>
              </div>

              <div>
                <label className="block text-[9px] font-mono text-neutral-400 uppercase tracking-wider mb-1">Service Special Instructions (Optional)</label>
                <input
                  type="text"
                  placeholder="Need custom engraving tag or specific delivery hours..."
                  value={paymentNote}
                  onChange={(e) => setPaymentNote(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded py-2 px-3 text-xs text-white focus:outline-none focus:border-amber-500/20"
                />
              </div>
            </div>

          </form>
        )}

        {/* Drawer Bottom Invoice Calculations */}
        <div className="bg-black border-t border-neutral-900 px-5 py-5 font-mono select-none">
          <div className="space-y-2 text-xs text-neutral-400 mb-5">
            <div className="flex justify-between">
              <span>Boutique Subtotal</span>
              <span className="text-white font-bold">Rs. {totalAmount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center text-[10px] text-neutral-500">
              <span className="flex items-center gap-1"><Truck size={10} /> Armored Insured Cargo Shipping</span>
              <span className="text-amber-500 font-bold uppercase">COMPLIMENTARY</span>
            </div>
            <div className="border-t border-neutral-900 pt-2 flex justify-between text-white text-sm font-bold">
              <span className="uppercase text-neutral-300">Total Vault Sum</span>
              <span className="text-amber-400 font-extrabold text-base">Rs. {totalAmount.toLocaleString()}</span>
            </div>
          </div>

          <div className="flex gap-2">
            {checkoutStep === 'checkout' && (
              <button
                type="button"
                onClick={() => setCheckoutStep('cart')}
                className="w-1/3 border border-neutral-800 hover:border-amber-505 text-white font-extrabold text-[10px] uppercase tracking-wider py-3.5 rounded cursor-pointer transition-colors"
              >
                Back To Bag
              </button>
            )}

            {checkoutStep === 'cart' ? (
              <button
                type="button"
                onClick={() => setCheckoutStep('checkout')}
                disabled={cart.length === 0}
                className="w-full bg-gradient-to-r from-amber-600 to-yellow-500 text-black font-black text-[11px] tracking-widest uppercase py-3.5 rounded cursor-pointer transition-colors hover:brightness-110 disabled:opacity-30 disabled:cursor-not-allowed text-center"
              >
                Proceed To Logistics
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmitOrder}
                disabled={isOrdering || cart.length === 0}
                className="w-2/3 bg-white text-black font-black text-[11px] tracking-widest uppercase py-3.5 rounded cursor-pointer transition-all hover:bg-neutral-200 disabled:opacity-40"
              >
                {isOrdering ? 'Dispatching Vault...' : 'Dispatch Order'}
              </button>
            )}
          </div>

          <div className="mt-3 text-[9px] text-neutral-600 text-center flex items-center justify-center gap-1">
            <ShieldCheck size={11} className="text-neutral-500" />
            Double-encrypted luxury cargo verification guidelines apply.
          </div>
        </div>

      </motion.div>
    </div>
  );
}
