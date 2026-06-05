import React, { useState, useEffect } from 'react';
import { Watch, Order, Review } from '../types';
import { dbService, apiAuth } from '../firebase';
import { motion } from 'motion/react';
import { 
  Trophy, 
  Plus, 
  Trash2, 
  RotateCcw, 
  CheckCircle, 
  TrendingUp, 
  Box, 
  Clock, 
  BadgeDollarSign, 
  Edit, 
  FileCheck,
  ChevronRight,
  PackageCheck,
  Star,
  Image,
  MessageSquareCode,
  LogOut
} from 'lucide-react';

interface AdminPanelProps {
  watches: Watch[];
  orders: Order[];
  reviews: Review[];
  onRefreshData: () => void;
  user: any;
}

export default function AdminPanel({ watches, orders, reviews, onRefreshData, user }: AdminPanelProps) {
  const [activeSubTab, setActiveSubTab] = useState<'inventory' | 'orders' | 'reviews'>('inventory');
  
  // Create / Edit states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editWatchId, setEditWatchId] = useState<string | null>(null);

  // Form Inputs
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState(0);
  const [imageUrl, setImageUrl] = useState("");
  const [category, setCategory] = useState<Watch['category']>("Men's Watches");
  const [stock, setStock] = useState(5);
  const [isNewArrival, setIsNewArrival] = useState(false);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [movement, setMovement] = useState("");
  const [caseSize, setCaseSize] = useState("");
  const [waterResistance, setWaterResistance] = useState("");
  const [strapMaterial, setStrapMaterial] = useState("");

  // Customer Reviews states
  const [isReviewFormOpen, setIsReviewFormOpen] = useState(false);
  const [editReviewId, setEditReviewId] = useState<string | null>(null);
  const [reviewUserName, setReviewUserName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewScreenshotUrl, setReviewScreenshotUrl] = useState("");
  const [reviewWatchId, setReviewWatchId] = useState("");

  const clearForm = () => {
    setEditWatchId(null);
    setName("");
    setDescription("");
    setPrice(0);
    setImageUrl("");
    setCategory("Men's Watches");
    setStock(5);
    setIsNewArrival(false);
    setIsBestSeller(false);
    setMovement("");
    setCaseSize("");
    setWaterResistance("");
    setStrapMaterial("");
  };

  const clearReviewForm = () => {
    setEditReviewId(null);
    setReviewUserName("");
    setReviewRating(5);
    setReviewComment("");
    setReviewScreenshotUrl("");
    setReviewWatchId("");
  };

  const handleEditClick = (watch: Watch) => {
    setEditWatchId(watch.id);
    setName(watch.name);
    setDescription(watch.description);
    setPrice(watch.price);
    setImageUrl(watch.imageUrl);
    setCategory(watch.category);
    setStock(watch.stock);
    setIsNewArrival(watch.isNewArrival);
    setIsBestSeller(watch.isBestSeller);
    setMovement(watch.movement || "");
    setCaseSize(watch.caseSize || "");
    setWaterResistance(watch.waterResistance || "");
    setStrapMaterial(watch.strapMaterial || "");
    setIsFormOpen(true);
  };

  const handleEditReviewClick = (rev: Review) => {
    setEditReviewId(rev.id);
    setReviewUserName(rev.userName);
    setReviewRating(rev.rating);
    setReviewComment(rev.comment);
    setReviewScreenshotUrl(rev.screenshotUrl);
    setReviewWatchId(rev.watchId || "");
    setIsReviewFormOpen(true);
  };

  // Image Upload File Handler via dynamic canvas Base64 encoding
  const handleLocalImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setImageUrl(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleReviewScreenshotUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setReviewScreenshotUrl(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitWatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || isNaN(price) || price <= 0 || !imageUrl) {
      alert("Please specify precise name, pricing details, and display image model.");
      return;
    }

    const payload: Omit<Watch, 'id'> = {
      name,
      description: description || "Exclusive luxury timepiece from VEYN-X Shop reserves.",
      price: Number(price),
      imageUrl,
      category,
      isNewArrival,
      isBestSeller,
      stock: Number(stock),
      movement: movement || "Swiss Quartz Accuracy",
      caseSize: caseSize || "40mm",
      waterResistance: waterResistance || "50m",
      strapMaterial: strapMaterial || "Alligator Bracelet"
    };

    try {
      if (editWatchId) {
        await dbService.updateWatch(editWatchId, payload);
      } else {
        await dbService.addWatch(payload);
      }
      setIsFormOpen(false);
      clearForm();
      onRefreshData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewUserName || !reviewComment || !reviewScreenshotUrl) {
      alert("Please specify customer name, descriptive comment, and verification screenshot/image.");
      return;
    }

    let resolvedWatchName = "General Service Inquiry";
    if (reviewWatchId) {
      const parentWatch = watches.find(w => w.id === reviewWatchId);
      if (parentWatch) resolvedWatchName = parentWatch.name;
    }

    const payload: Omit<Review, 'id'> = {
      watchId: reviewWatchId || "",
      watchName: resolvedWatchName,
      userName: reviewUserName,
      rating: Number(reviewRating),
      comment: reviewComment,
      screenshotUrl: reviewScreenshotUrl,
      createdAt: new Date().toISOString()
    };

    try {
      if (editReviewId) {
        await dbService.updateReview(editReviewId, payload);
      } else {
        await dbService.addReview(payload);
      }
      setIsReviewFormOpen(false);
      clearReviewForm();
      onRefreshData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteWatch = async (id: string) => {
    if (!confirm("Are you certain you want to lock and remove this timepiece from public collections?")) return;
    try {
      await dbService.deleteWatch(id);
      onRefreshData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteReview = async (id: string) => {
    if (!confirm("Are you certain you want to delete this customer review and proof?")) return;
    try {
      await dbService.deleteReview(id);
      onRefreshData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateStatus = async (orderId: string, status: Order['status']) => {
    try {
      await dbService.updateOrderStatus(orderId, status);
      onRefreshData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!confirm("Confirm order audit deletion? This cannot be undone.")) return;
    try {
      await dbService.deleteOrder(orderId);
      onRefreshData();
    } catch (e) {
      console.error(e);
    }
  };

  // Safe Analytics Dashboard aggregates
  const totalValuation = watches.reduce((acc, curr) => acc + (curr.price * curr.stock), 0);
  const activeOrdersCount = orders.filter(o => o.status === 'pending' || o.status === 'processing').length;
  const pendingOrdersRevenue = orders.filter(o => o.status !== 'cancelled').reduce((acc, curr) => acc + curr.totalAmount, 0);
  const lowStockCount = watches.filter(w => w.stock <= 2).length;

  return (
    <section className="bg-black text-white py-10 min-h-screen font-sans px-6 select-none">
      <div className="max-w-7xl mx-auto">
        
        {/* Admin Header Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-neutral-900 pb-8 mb-8">
          <div>
            <div className="flex items-center gap-2 text-amber-500 font-mono text-[10px] uppercase font-bold tracking-widest mb-1">
              <Trophy size={11} /> Double Encrypted VEYN-X Vault
            </div>
            <h2 className="text-3xl font-black uppercase text-white tracking-wide">
              AUTHORIZED SHOP CONTROLLERS
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={async () => {
                await apiAuth.logout();
                window.location.reload();
              }}
              className="border border-red-500/30 hover:bg-red-950/20 text-red-400 text-xs font-black tracking-widest py-3 px-5 rounded uppercase transition-colors cursor-pointer flex items-center gap-2"
              id="admin-logout-dash-btn"
            >
              <LogOut size={13} />
              <span>Exit Vault</span>
            </button>

            {activeSubTab === 'reviews' ? (
              <button
                onClick={() => { clearReviewForm(); setIsReviewFormOpen(!isReviewFormOpen); }}
                className="bg-amber-600 hover:bg-amber-500 text-black text-xs font-black tracking-widest py-3 px-6 rounded uppercase transition-colors cursor-pointer flex items-center gap-2"
              >
                <Plus size={14} className="stroke-[3]" />
                Add Verified Review
              </button>
            ) : (
              <button
                onClick={() => { clearForm(); setIsFormOpen(!isFormOpen); }}
                className="bg-amber-600 hover:bg-amber-500 text-black text-xs font-black tracking-widest py-3 px-6 rounded uppercase transition-colors cursor-pointer flex items-center gap-2"
              >
                <Plus size={14} className="stroke-[3]" />
                Add Timepiece
              </button>
            )}
          </div>
        </div>

        {/* Aggregate Stats Area */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          
          <div className="bg-neutral-950 border border-neutral-900 rounded p-4 text-white flex items-center gap-4">
            <div className="w-12 h-12 rounded bg-amber-500/10 flex items-center justify-center text-amber-500">
              <BadgeDollarSign size={22} />
            </div>
            <div>
              <span className="block text-[9px] font-mono text-neutral-500 uppercase tracking-widest">Vault Valuation</span>
              <span className="block text-lg font-black text-white font-mono mt-0.5">Rs. {totalValuation.toLocaleString()}</span>
            </div>
          </div>

          <div className="bg-neutral-950 border border-neutral-900 rounded p-4 text-white flex items-center gap-4">
            <div className="w-12 h-12 rounded bg-amber-500/10 flex items-center justify-center text-amber-500">
              <Clock size={22} className="animate-pulse" />
            </div>
            <div>
              <span className="block text-[9px] font-mono text-neutral-500 uppercase tracking-widest">Active Leads</span>
              <span className="block text-lg font-black text-white font-mono mt-0.5">{activeOrdersCount} Pending</span>
            </div>
          </div>

          <div className="bg-neutral-950 border border-neutral-900 rounded p-4 text-white flex items-center gap-4">
            <div className="w-12 h-12 rounded bg-amber-500/10 flex items-center justify-center text-amber-500">
              <TrendingUp size={22} />
            </div>
            <div>
              <span className="block text-[9px] font-mono text-neutral-500 uppercase tracking-widest">Accumulated Revenue</span>
              <span className="block text-lg font-black text-white font-mono mt-0.5">Rs. {pendingOrdersRevenue.toLocaleString()}</span>
            </div>
          </div>

          <div className="bg-neutral-950 border border-neutral-900 rounded p-4 text-white flex items-center gap-4">
            <div className="w-12 h-12 rounded bg-amber-500/10 flex items-center justify-center text-amber-500">
              <Box size={22} />
            </div>
            <div>
              <span className="block text-[9px] font-mono text-neutral-500 uppercase tracking-widest">Critical Inventory</span>
              <span className={`block text-lg font-black font-mono mt-0.5 ${lowStockCount > 3 ? 'text-amber-500' : 'text-neutral-300'}`}>
                {lowStockCount} items Low Stock
              </span>
            </div>
          </div>

        </div>

        {/* Watch Creation Form / Editing Drawer */}
        {isFormOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-neutral-950 border border-amber-500/20 rounded p-6 mb-10 text-white shadow-2xl relative"
          >
            <h3 className="font-bold text-sm text-amber-400 uppercase tracking-widest border-b border-neutral-900 pb-3 mb-5">
              {editWatchId ? "REDEFINE CURRENT LUXURY TIMEPIECE" : "REGISTER TO VAULT INVENTORY"}
            </h3>

            <form onSubmit={handleSubmitWatch} className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
              
              {/* Product Info parameters */}
              <div className="space-y-4">
                <div>
                  <label className="block text-[9px] font-mono text-neutral-400 uppercase mb-1">Timepiece Reference Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Rolex Oyster Nautilus"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded py-2 px-3 text-white focus:outline-none focus:border-amber-500/20"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-mono text-neutral-400 uppercase mb-1">Atelier Category Class</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Watch['category'])}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded py-2 px-3 text-white focus:outline-none"
                  >
                    <option value="Men's Watches">Men's Watches</option>
                    <option value="Women's Watches">Women's Watches</option>
                    <option value="Couple Watches">Couple Watches</option>
                    <option value="Premium Collection">Premium Collection</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[9px] font-mono text-neutral-400 uppercase mb-1">Atelier Price (PKR)</label>
                    <input
                      type="number"
                      required
                      min={0}
                      placeholder="12000"
                      value={price || ""}
                      onChange={(e) => setPrice(Number(e.target.value))}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded py-2 px-3 text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-mono text-neutral-400 uppercase mb-1">Vault Inventory Stock</label>
                    <input
                      type="number"
                      required
                      min={0}
                      placeholder="5"
                      value={stock || ""}
                      onChange={(e) => setStock(Number(e.target.value))}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded py-2 px-3 text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex gap-4 pt-2">
                  <label className="flex items-center gap-1.5 cursor-pointer selection:bg-transparent">
                    <input
                      type="checkbox"
                      checked={isNewArrival}
                      onChange={(e) => setIsNewArrival(e.target.checked)}
                      className="accent-amber-500"
                    />
                    <span className="text-neutral-400 text-[10px] uppercase">Tag New Arrival</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer selection:bg-transparent">
                    <input
                      type="checkbox"
                      checked={isBestSeller}
                      onChange={(e) => setIsBestSeller(e.target.checked)}
                      className="accent-amber-500"
                    />
                    <span className="text-neutral-400 text-[10px] uppercase">Tag Best Seller</span>
                  </label>
                </div>
              </div>

              {/* Technical Specifications sheet fields */}
              <div className="space-y-4 col-span-1">
                <div>
                  <label className="block text-[9px] font-mono text-neutral-400 uppercase mb-1">Calibre Engine / Movement</label>
                  <input
                    type="text"
                    placeholder="Calibre 3130 Swiss Mechanical"
                    value={movement}
                    onChange={(e) => setMovement(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded py-2 px-3 text-white focus:outline-none"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[9px] font-mono text-neutral-400 uppercase mb-1">Case Size (e.g. 41mm)</label>
                    <input
                      type="text"
                      placeholder="41mm"
                      value={caseSize}
                      onChange={(e) => setCaseSize(e.target.value)}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded py-2 px-3 text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-mono text-neutral-400 uppercase mb-1">Water depth test</label>
                    <input
                      type="text"
                      placeholder="100m"
                      value={waterResistance}
                      onChange={(e) => setWaterResistance(e.target.value)}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded py-2 px-3 text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[9px] font-mono text-neutral-400 uppercase mb-1">Strap Material bracelet</label>
                  <input
                    type="text"
                    placeholder="18ct Oyster yellow gold link"
                    value={strapMaterial}
                    onChange={(e) => setStrapMaterial(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded py-2 px-3 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-mono text-neutral-400 uppercase mb-1">Product Marketing Description</label>
                  <textarea
                    rows={2}
                    placeholder="Enter elegant luxury copy detail..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded py-2 px-3 text-white focus:outline-none resize-none"
                  />
                </div>
              </div>

              {/* Watch Photo Model / Image Handler */}
              <div className="space-y-4">
                <div>
                  <label className="block text-[9px] font-mono text-neutral-400 uppercase mb-1">Direct display photo URL</label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/photo-..."
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded py-2 px-3 text-white focus:outline-none"
                  />
                </div>

                {/* Local Custom File upload support - requested by customer "Upload product images" */}
                <div>
                  <label className="block text-[9px] font-mono text-neutral-400 uppercase mb-1">Or upload local image file</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLocalImageUpload}
                    className="w-full text-neutral-500 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-[10px] file:font-bold file:uppercase file:bg-amber-600 file:text-black file:hover:brightness-110 file:cursor-pointer text-xs"
                  />
                </div>

                {imageUrl && (
                  <div className="flex gap-2.5 items-center p-2.5 border border-dashed border-neutral-900 rounded">
                    <img src={imageUrl} alt="" className="w-12 h-12 object-cover rounded" />
                    <div>
                      <span className="block text-[8px] font-mono text-neutral-600 uppercase">Interactive Target Preview</span>
                      <span className="text-[10px] text-emerald-400 block truncate max-w-[200px]">Asset Loaded successfully</span>
                    </div>
                  </div>
                )}

                {/* Form Buttons */}
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => { clearForm(); setIsFormOpen(false); }}
                    className="w-1/2 border border-neutral-900 hover:border-neutral-800 text-neutral-400 py-3 rounded uppercase font-bold tracking-widest text-[10px] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="w-1/2 bg-white text-black hover:bg-neutral-200 py-3 rounded uppercase font-black tracking-widest text-[10px] cursor-pointer text-center"
                  >
                    {editWatchId ? "Update Watch" : "Commit to Vault"}
                  </button>
                </div>
              </div>

            </form>
          </motion.div>
        )}

        {/* Customer Review Creation/Editing Drawer */}
        {isReviewFormOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-neutral-950 border border-amber-500/20 rounded p-6 mb-10 text-white shadow-2xl relative"
          >
            <h3 className="font-bold text-sm text-amber-400 uppercase tracking-widest border-b border-neutral-900 pb-3 mb-5">
              {editReviewId ? "REWRITE CUSTOMER REVIEW DETAILS" : "PUBLISH VERIFIED CUSTOMER REVIEW LOG"}
            </h3>

            <form onSubmit={handleSubmitReview} className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
              
              <div className="space-y-4">
                <div>
                  <label className="block text-[9px] font-mono text-neutral-400 uppercase mb-1">Customer / Reviewer Name</label>
                  <input
                    type="text"
                    required
                    placeholder="E.g. Alexander Vance"
                    value={reviewUserName}
                    onChange={(e) => setReviewUserName(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded py-2 px-3 text-white focus:outline-none focus:border-amber-500/20"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-mono text-neutral-400 uppercase mb-1">Star Sentiment Rating (1-5)</label>
                  <select
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded py-2 px-3 text-white focus:outline-none"
                  >
                    <option value="5">⭐⭐⭐⭐⭐ - 5 Stars Experience</option>
                    <option value="4">⭐⭐⭐⭐ - 4 Stars Experience</option>
                    <option value="3">⭐⭐⭐ - 3 Stars</option>
                    <option value="2">⭐⭐ - 2 Stars</option>
                    <option value="1">⭐ - 1 Star</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[9px] font-mono text-neutral-400 uppercase mb-1">Link to Atelier Watch Model</label>
                  <select
                    value={reviewWatchId}
                    onChange={(e) => setReviewWatchId(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded py-2 px-3 text-white focus:outline-none"
                  >
                    <option value="">General Atelier Service Review</option>
                    {watches.map(w => (
                      <option key={w.id} value={w.id}>{w.name} (Rs. {w.price.toLocaleString()})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[9px] font-mono text-neutral-400 uppercase mb-1">Customer Experience Narrative</label>
                <textarea
                  rows={6}
                  required
                  placeholder="Insert review text copy detailing feedback..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded py-2 px-3 text-white focus:outline-none resize-none font-sans leading-relaxed"
                />
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[9px] font-mono text-neutral-400 uppercase mb-1">Screenshot Verification Image URL</label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/photo-..."
                    value={reviewScreenshotUrl}
                    onChange={(e) => setReviewScreenshotUrl(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded py-2 px-3 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-mono text-neutral-400 uppercase mb-1">Or upload WhatsApp Chat / Order Proof</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleReviewScreenshotUpload}
                    className="w-full text-neutral-500 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-[10px] file:font-bold file:uppercase file:bg-amber-600 file:text-black file:hover:brightness-110 file:cursor-pointer text-xs"
                  />
                </div>

                {reviewScreenshotUrl && (
                  <div className="flex gap-2.5 items-center p-2 border border-dashed border-neutral-900 rounded bg-black/40">
                    <img src={reviewScreenshotUrl} alt="" className="w-10 h-10 object-cover rounded" />
                    <div>
                      <span className="block text-[8px] font-mono text-neutral-600 uppercase">Verification Evidence Loaded</span>
                      <span className="text-[9px] text-emerald-400 block truncate max-w-[170px]">Image compiled successfully</span>
                    </div>
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => { clearReviewForm(); setIsReviewFormOpen(false); }}
                    className="w-1/2 border border-neutral-900 hover:border-neutral-800 text-neutral-400 py-3 rounded uppercase font-bold tracking-widest text-[10px] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="w-1/2 bg-white text-black hover:bg-neutral-200 py-3 rounded uppercase font-black tracking-widest text-[10px] cursor-pointer text-center"
                  >
                    {editReviewId ? "Update Review" : "Publish Feedback"}
                  </button>
                </div>
              </div>

            </form>
          </motion.div>
        )}

        {/* Dashboard sub navigation */}
        <div className="flex border-b border-neutral-900 mb-6 text-xs font-mono uppercase tracking-[0.15em] select-none gap-6">
          <button
            onClick={() => setActiveSubTab('inventory')}
            className={`pb-3 font-semibold transition-all cursor-pointer ${activeSubTab === 'inventory' ? 'text-amber-400 border-b-2 border-amber-500' : 'text-neutral-500 hover:text-white'}`}
          >
            Vault Inventory ({watches.length})
          </button>
          <button
            onClick={() => setActiveSubTab('orders')}
            className={`pb-3 font-semibold transition-all cursor-pointer ${activeSubTab === 'orders' ? 'text-amber-400 border-b-2 border-amber-500' : 'text-neutral-500 hover:text-white'}`}
          >
            Transactions & Leads ({orders.length})
          </button>
          <button
            onClick={() => setActiveSubTab('reviews')}
            className={`pb-3 font-semibold transition-all cursor-pointer ${activeSubTab === 'reviews' ? 'text-amber-400 border-b-2 border-amber-500' : 'text-neutral-500 hover:text-white'}`}
          >
            Feedback Logs ({reviews.length})
          </button>
        </div>

        {activeSubTab === 'inventory' && (
          /* Inventory Items Table Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {watches.map(watch => {
              const outOfStock = watch.stock <= 0;
              return (
                <div key={watch.id} className="bg-neutral-950 border border-neutral-900 p-4 rounded flex gap-4 text-white hover:border-neutral-800 transition-colors">
                  <img 
                    src={watch.imageUrl} 
                    alt={watch.name} 
                    className="w-20 h-20 object-cover rounded border border-neutral-900"
                    referrerPolicy="no-referrer"
                  />
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[10px] font-mono text-amber-500 uppercase">{watch.category}</span>
                      <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded ${watch.stock > 3 ? 'text-emerald-400 bg-emerald-950/20' : watch.stock > 0 ? 'text-amber-400 bg-amber-950/20' : 'text-red-400 bg-red-950/20'}`}>
                        {watch.stock > 0 ? `${watch.stock} stock` : 'sold out'}
                      </span>
                    </div>

                    <h4 className="font-extrabold text-sm uppercase text-white tracking-wide truncate mb-0.5">{watch.name}</h4>
                    <span className="block text-xs font-mono font-bold text-amber-400 mb-3">Rs. {watch.price.toLocaleString()}</span>

                    {/* Stock management buttons and controls */}
                    <div className="flex justify-between items-center bg-black/40 p-2 border border-neutral-900 rounded">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[9px] text-neutral-500 font-mono uppercase">Add/Sub Stock:</span>
                        <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded">
                          <button
                            onClick={() => dbService.updateWatch(watch.id, { stock: Math.max(0, watch.stock - 1) }).then(onRefreshData)}
                            className="px-2 py-0.5 font-bold hover:text-amber-400"
                          >
                            -
                          </button>
                          <span className="text-[10px] font-mono font-bold px-1.5 text-neutral-200">{watch.stock}</span>
                          <button
                            onClick={() => dbService.updateWatch(watch.id, { stock: watch.stock + 1 }).then(onRefreshData)}
                            className="px-2 py-0.5 font-bold hover:text-amber-400"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditClick(watch)}
                          className="p-1 border border-neutral-800 rounded hover:text-amber-400 hover:border-amber-500/20 cursor-pointer"
                          title="Edit product"
                        >
                          <Edit size={12} />
                        </button>
                        <button
                          onClick={() => handleDeleteWatch(watch.id)}
                          className="p-1 border border-neutral-800 rounded hover:text-red-400 hover:border-red-500/20 cursor-pointer"
                          title="Delete reference"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeSubTab === 'orders' && (
          /* Client Transactions / Leads List */
          <div className="space-y-4">
            {orders.length === 0 ? (
              <p className="text-sm text-neutral-500 italic py-10 text-center font-mono uppercase">No collection dispatches lodged yet.</p>
            ) : (
              orders.map(order => (
                <div key={order.id} className="bg-neutral-950 border border-neutral-950 p-5 rounded text-white relative flex flex-col gap-4 border-l-4 border-l-amber-500">
                  
                  {/* Ledger Header details */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-neutral-900 pb-3 gap-2 text-xs">
                    <div>
                      <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest mr-1.5">Dispatch Ledger ID:</span>
                      <strong className="text-white font-mono uppercase tracking-tight">{order.id}</strong>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-neutral-500 font-mono text-[10px]">{new Date(order.createdAt).toLocaleDateString()}</span>
                      
                      {/* Payment Badge type */}
                      <span className="bg-neutral-900 text-amber-500 border border-amber-500/20 rounded font-mono text-[9px] px-2 py-0.5 uppercase font-bold tracking-wider">
                        {order.paymentMethod}
                      </span>
                    </div>
                  </div>

                  {/* Customer coordinates and Purchased models block */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 text-xs">
                    
                    <div className="md:col-span-4 space-y-2.5">
                      <h5 className="font-mono text-[9px] uppercase tracking-widest text-amber-500">Client Coordinates</h5>
                      
                      <div className="space-y-1.5 font-light text-neutral-300">
                        <p className="font-bold flex items-center gap-1.5 text-white">
                          <CheckCircle size={12} className="text-emerald-500" />
                          {order.customerName}
                        </p>
                        <p className="font-mono text-[11px] text-neutral-400 leading-none">{order.customerEmail}</p>
                        <p className="font-mono text-[11px] text-neutral-400">{order.customerPhone}</p>
                        <p className="leading-normal max-w-xs">{order.customerAddress}</p>
                      </div>

                      {order.paymentNote && (
                        <div className="p-2 border border-neutral-900 bg-neutral-950 rounded text-[10px] text-amber-400/80 leading-relaxed font-light">
                          <strong>Client note:</strong> {order.paymentNote}
                        </div>
                      )}
                    </div>

                    {/* Order Timepieces list Column */}
                    <div className="md:col-span-5 space-y-2">
                      <h5 className="font-mono text-[9px] uppercase tracking-widest text-amber-500">Acquired Timepieces</h5>
                      
                      <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
                        {order.items.map((it, idx) => (
                          <div key={idx} className="flex gap-2.5 items-center justify-between p-1.5 bg-neutral-900/25 border border-neutral-900 rounded">
                            <div className="flex items-center gap-2 max-w-[70%]">
                              <img src={it.imageUrl} alt="" className="w-8 h-8 rounded object-cover" />
                              <span className="text-xs uppercase font-semibold text-neutral-300 truncate">{it.name}</span>
                            </div>
                            <span className="text-xs font-mono text-neutral-400">
                              {it.quantity}x @ Rs. {it.price.toLocaleString()}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 border-t border-neutral-900 flex justify-between font-mono text-white text-xs font-bold">
                        <span>Checkout Valuation Sum:</span>
                        <span className="text-amber-500 font-extrabold text-sm">Rs. {order.totalAmount.toLocaleString()}</span>
                      </div>
                    </div>

                    {/* Management and logistics status dropdown actions */}
                    <div className="md:col-span-3 flex flex-col justify-between items-end gap-4 min-h-[140px]">
                      
                      <div className="w-full text-right select-none">
                        <span className="block text-[8px] font-mono text-neutral-500 uppercase tracking-widest mb-1">Lead Logistics Status</span>
                        
                        <div className="flex justify-end gap-1 font-mono text-[10px] uppercase font-bold">
                          {order.status === 'pending' && <span className="text-amber-400 border border-amber-500/25 bg-amber-950/20 px-2 py-0.5 rounded">Pending Audit</span>}
                          {order.status === 'processing' && <span className="text-sky-400 border border-sky-500/25 bg-sky-950/20 px-2 py-0.5 rounded">In Process</span>}
                          {order.status === 'shipped' && <span className="text-indigo-400 border border-indigo-505 bg-indigo-950/20 px-2 py-0.5 rounded flex items-center gap-1"><PackageCheck size={11} /> Spacers Dispatch</span>}
                          {order.status === 'delivered' && <span className="text-emerald-400 border border-emerald-500/25 bg-emerald-950/20 px-2 py-0.5 rounded">Safe Delivered</span>}
                          {order.status === 'cancelled' && <span className="text-red-400 border border-red-500/25 bg-red-955 px-2 py-0.5 rounded">Cancelled</span>}
                        </div>
                      </div>

                      {/* Dropdown switch standard status */}
                      <div className="w-full space-y-2">
                        <div>
                          <label className="block text-[8px] font-mono text-neutral-500 uppercase tracking-widest mb-1 text-right">Alter Logistics Status</label>
                          <select
                            value={order.status}
                            onChange={(e) => handleUpdateStatus(order.id, e.target.value as Order['status'])}
                            className="bg-neutral-900 text-white text-xs border border-neutral-800 rounded py-1.5 px-2.5 w-full cursor-pointer focus:outline-none"
                          >
                            <option value="pending">Mark Pending Audit</option>
                            <option value="processing">Mark In Process</option>
                            <option value="shipped">Mark Shipped</option>
                            <option value="delivered">Mark Delivered</option>
                            <option value="cancelled">Mark Cancelled</option>
                          </select>
                        </div>

                        <button
                          onClick={() => handleDeleteOrder(order.id)}
                          className="w-full bg-red-955 border border-red-500/30 hover:bg-neutral-900 hover:text-red-400 transition-colors py-1 px-2.5 rounded font-bold uppercase tracking-wider text-[10px] cursor-pointer flex items-center justify-center gap-1"
                        >
                          <Trash2 size={11} /> Delete Record
                        </button>
                      </div>

                    </div>

                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeSubTab === 'reviews' && (
          /* Customer Reviews Management Table / Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {reviews.length === 0 ? (
              <div className="col-span-2 text-center py-10 bg-neutral-950 border border-neutral-900 rounded font-mono uppercase text-xs text-neutral-500 text-[10px]">
                No customer ratings registers logged yet.
              </div>
            ) : (
              reviews.map((rev) => (
                <div key={rev.id} className="bg-neutral-950 border border-neutral-900 p-4 rounded flex gap-4 text-white hover:border-neutral-800 transition-colors relative">
                  
                  {rev.screenshotUrl && (
                    <img 
                      src={rev.screenshotUrl} 
                      alt="Review screenshot proof" 
                      className="w-20 h-28 object-cover rounded border border-neutral-900 shrink-0"
                      referrerPolicy="no-referrer"
                    />
                  )}

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center">
                          {Array.from({ length: 5 }).map((_, idx) => (
                            <Star 
                              key={idx} 
                              size={11} 
                              className={idx < rev.rating ? "fill-amber-500 text-amber-500" : "text-neutral-800"} 
                            />
                          ))}
                        </div>
                        <span className="text-[9px] font-mono text-neutral-500 uppercase">
                          {new Date(rev.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      <strong className="block text-sm font-extrabold uppercase text-white truncate mb-0.5">
                        {rev.userName}
                      </strong>

                      {rev.watchName && (
                        <span className="block text-[9px] font-mono text-amber-500 uppercase tracking-wider mb-2">
                          Linked: {rev.watchName}
                        </span>
                      )}

                      <p className="text-neutral-400 text-xs italic line-clamp-3">
                        "{rev.comment}"
                      </p>
                    </div>

                    <div className="flex justify-end gap-2 mt-4 pt-2 border-t border-neutral-900">
                      <button
                        onClick={() => handleEditReviewClick(rev)}
                        className="p-1 px-2.5 border border-neutral-800 rounded hover:text-amber-400 hover:border-amber-500/20 text-[10px] font-mono uppercase flex items-center gap-1 cursor-pointer"
                        title="Edit review properties"
                      >
                        <Edit size={10} /> Edit
                      </button>
                      <button
                        onClick={() => handleDeleteReview(rev.id)}
                        className="p-1 px-2.5 border border-neutral-800 rounded hover:text-red-400 hover:border-red-500/20 text-[10px] font-mono uppercase flex items-center gap-1 cursor-pointer"
                        title="Remove review"
                      >
                        <Trash2 size={10} /> Delete
                      </button>
                    </div>

                  </div>
                </div>
              ))
            )}
          </div>
        )}

      </div>
    </section>
  );
}
