import React, { useState, useEffect } from 'react';
import { dbService, apiAuth } from './firebase';
import { Watch, CartItem, Order, Review, FAQItem } from './types';
import Header from './components/Header';
import Hero from './components/Hero';
import WatchCard from './components/WatchCard';
import ProductDetailModal from './components/ProductDetailModal';
import CartDrawer from './components/CartDrawer';
import AdminPanel from './components/AdminPanel';
import AdminLogin from './components/AdminLogin';
import CustomerReviews from './components/CustomerReviews';
import Footer from './components/Footer';
import WhatsAppButton from './components/WhatsAppButton';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  Trash2, 
  ShoppingBag, 
  Award, 
  MapPin, 
  Mail, 
  Phone, 
  Send,
  Sparkles,
  RefreshCw,
  Search,
  Filter,
  CheckCircle,
  HelpCircle,
  ChevronDown,
  X,
  Truck
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('home'); // home, shop, admin
  const [watches, setWatches] = useState<Watch[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Watch[]>([]);
  const [user, setUser] = useState<any>(null);

  // States for search and filter controls
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [priceRange, setPriceRange] = useState<number>(100000);
  const [stockOnly, setStockOnly] = useState<boolean>(false);
  const [selectedTag, setSelectedTag] = useState<string>("All"); // All, New Arrivals, Best Sellers

  // UI state toggles
  const [selectedWatch, setSelectedWatch] = useState<Watch | null>(null);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState<boolean>(false);
  const [successOrderId, setSuccessOrderId] = useState<string | null>(null);

  // Policy Modal state
  const [policyType, setPolicyType] = useState<'shipping' | 'refund' | 'about' | 'contact' | null>(null);

  // FAQ drop state
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  // Contact form state
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [contactSuccess, setContactSuccess] = useState(false);

  // Theme support: Light Mode & Dark Mode
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('veyn_theme');
    return (saved === 'light' || saved === 'dark') ? saved : 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.add('light-theme');
      root.classList.remove('dark-theme');
    } else {
      root.classList.add('dark-theme');
      root.classList.remove('light-theme');
    }
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme(prev => {
      const next = prev === 'light' ? 'dark' : 'light';
      localStorage.setItem('veyn_theme', next);
      return next;
    });
  };

  useEffect(() => {
    // Authenticate changes
    const unsub = apiAuth.onStateChange((currentUser) => {
      setUser(currentUser);
    });

    // Direct /admin or #admin route check
    const handleLocationRoute = () => {
      const pathname = window.location.pathname;
      const hash = window.location.hash;
      if (pathname === '/admin' || pathname.endsWith('/admin') || hash === '#/admin' || hash === '#admin') {
        setActiveTab('admin');
      }
    };
    handleLocationRoute();
    window.addEventListener('popstate', handleLocationRoute);
    window.addEventListener('hashchange', handleLocationRoute);

    // Populate collections
    loadAllData();

    // Load static Cart and Wishlist from localStorage
    const savedCart = localStorage.getItem('veyn_cart');
    const savedWishlist = localStorage.getItem('veyn_wishlist');
    if (savedCart) setCart(JSON.parse(savedCart));
    if (savedWishlist) setWishlist(JSON.parse(savedWishlist));

    return () => {
      unsub();
      window.removeEventListener('popstate', handleLocationRoute);
      window.removeEventListener('hashchange', handleLocationRoute);
    };
  }, []);

  const loadAllData = async () => {
    try {
      const dbWatches = await dbService.getWatches();
      setWatches(dbWatches);

      const dbOrders = await dbService.getOrders();
      setOrders(dbOrders);

      const dbReviews = await dbService.getReviews();
      setReviews(dbReviews);
    } catch (e) {
      console.warn("Could not retrieve online DB datasets, falling back to local dataset registers.", e);
    }
  };

  // Persist local selections
  const saveCart = (newCart: CartItem[]) => {
    setCart(newCart);
    localStorage.setItem('veyn_cart', JSON.stringify(newCart));
  };

  const saveWishlist = (newWishlist: Watch[]) => {
    setWishlist(newWishlist);
    localStorage.setItem('veyn_wishlist', JSON.stringify(newWishlist));
  };

  // Add / edit cart handlers
  const handleAddToCart = (watch: Watch) => {
    const existing = cart.find(item => item.watch.id === watch.id);
    if (existing) {
      if (existing.quantity >= watch.stock) {
        alert(`Boutique currently has only ${watch.stock} of ${watch.name} in vault reserves.`);
        return;
      }
      const updated = cart.map(item => item.watch.id === watch.id ? { ...item, quantity: item.quantity + 1 } : item);
      saveCart(updated);
    } else {
      saveCart([...cart, { watch, quantity: 1 }]);
    }
    // Launch sidebar
    setIsCartOpen(true);
  };

  const handleUpdateCartQty = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveItem(productId);
      return;
    }
    const targetItem = cart.find(item => item.watch.id === productId);
    if (targetItem && quantity > targetItem.watch.stock) {
      alert(`The maximum allocation for this luxury reference in catalog is ${targetItem.watch.stock} units.`);
      return;
    }
    const updated = cart.map(item => item.watch.id === productId ? { ...item, quantity } : item);
    saveCart(updated);
  };

  const handleRemoveItem = (productId: string) => {
    const filtered = cart.filter(item => item.watch.id !== productId);
    saveCart(filtered);
  };

  const handleClearCart = () => {
    saveCart([]);
  };

  const handleToggleWishlist = (watch: Watch) => {
    const exists = wishlist.some(item => item.id === watch.id);
    if (exists) {
      const filtered = wishlist.filter(item => item.id !== watch.id);
      saveWishlist(filtered);
    } else {
      saveWishlist([...wishlist, watch]);
    }
  };

  const handleInstantBuy = (watch: Watch) => {
    const isAdded = cart.find(item => item.watch.id === watch.id);
    if (!isAdded) {
      saveCart([...cart, { watch, quantity: 1 }]);
    }
    setIsCartOpen(true);
  };

  // Customer Contact Feedback submit handling
  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName || !contactEmail || !contactMessage) return;
    setContactSuccess(true);
    setContactName("");
    setContactEmail("");
    setContactMessage("");
    setTimeout(() => setContactSuccess(false), 5000);
  };

  // Double filter calculations for Shop grid
  const filteredWatches = watches.filter(watch => {
    // 1. Search Query
    const queryMatch = searchQuery === "" || 
      watch.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      watch.description.toLowerCase().includes(searchQuery.toLowerCase()) || 
      watch.category.toLowerCase().includes(searchQuery.toLowerCase());

    // 2. Category
    const categoryMatch = selectedCategory === "All" || watch.category === selectedCategory;

    // 3. Price Limit (Slider matches)
    const priceMatch = watch.price <= priceRange;

    // 4. Stock Count Filter
    const stockMatch = !stockOnly || watch.stock > 0;

    // 5. Product tag (New / Best Seller toggles)
    let tagMatch = true;
    if (selectedTag === "New Arrivals") tagMatch = watch.isNewArrival === true;
    if (selectedTag === "Best Sellers") tagMatch = watch.isBestSeller === true;

    return queryMatch && categoryMatch && priceMatch && stockMatch && tagMatch;
  });

  const faqs: FAQItem[] = [
    {
      question: "Are VEYN-X Shop models fully certified and original?",
      answer: "Every timepiece is subjected to multiple verification checkpoints with our internal clockmakers before going on display. Your selection arrives in secure armoured logistics alongside its corresponding origin dossier, certified serial parameters, and official brand booklet card."
    },
    {
      question: "How does the complementary Armored Secure Logistics shipping operate?",
      answer: "We deploy armoured secure carriers globally. Transit cargo is double-encrypted and fully insured for its exact valuation sum. Signature checking and identity passports are strictly verified upon arrival at your destination coordinates."
    },
    {
      question: "If I choose WhatsApp checkout, how is the transaction concluded?",
      answer: "An invoice is automatically drafted and loaded to our direct WhatsApp concierge (03715690160). Our concierge specialists will consult with you immediately to coordinate preferred wire methods, custom sizing parameters, and armored dispatch logistics times."
    },
    {
      question: "Can I sell or trade my personal watch through VEYN-XShop?",
      answer: "Yes, our certified experts analyze high-grade sports watch cases, automatic movements, and rare vintage timepieces daily. Please connect with our concierge directly via Phone (03715690160) or Email (uk707357@gmail.com) to coordinate private evaluations."
    }
  ];

  return (
    <div className={`bg-black text-white min-h-screen flex flex-col justify-between font-sans relative antialiased selection:bg-amber-500 selection:text-black ${theme}-theme theme-transition`}>
      
      {/* Premium WhatsApp Concierge Trigger */}
      <WhatsAppButton />

      {/* Global Navigation Hub */}
      <Header
        cart={cart}
        wishlist={wishlist}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onNavigateToShop={(category) => {
          if (category) setSelectedCategory(category);
          setActiveTab('shop');
        }}
        onNavigateToHome={() => setActiveTab('home')}
        onOpenPolicy={(type) => setPolicyType(type)}
        user={user}
        setUser={setUser}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      {/* Primary Display Windows */}
      <main className="flex-grow">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-12"
            >
              {/* Cinematic Billboard Showcase */}
              <Hero 
                onExploreClick={() => setActiveTab('shop')} 
                onCategoryFilter={(cat) => {
                  setSelectedCategory(cat);
                  setActiveTab('shop');
                }}
              />

              {/* Spotlight: Featured Curations (New & Best Sellers) */}
              <section className="max-w-7xl mx-auto px-6 py-8">
                <div className="flex flex-col md:flex-row items-baseline justify-between mb-8 border-b border-neutral-900 pb-4">
                  <div>
                    <h3 className="text-xl font-extrabold uppercase mt-1 tracking-wider text-white">THE SPECIAL RESERVE</h3>
                    <p className="text-[10px] font-mono text-amber-500 uppercase tracking-widest mt-0.5">Highly coveted watch references currently in vault</p>
                  </div>
                  <button
                    onClick={() => { setSelectedTag("Best Sellers"); setActiveTab("shop"); }}
                    className="text-xs text-neutral-400 hover:text-amber-400 font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-colors pt-2 md:pt-0"
                  >
                    View Best Sellers
                    <ChevronDown size={14} className="-rotate-90 text-amber-500" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {watches.slice(0, 4).map(watch => (
                    <WatchCard
                      key={watch.id}
                      watch={watch}
                      onViewDetails={(w) => setSelectedWatch(w)}
                      onAddToCart={handleAddToCart}
                      onInstantBuy={handleInstantBuy}
                      onToggleWishlist={handleToggleWishlist}
                      isWishlisted={wishlist.some(item => item.id === watch.id)}
                      reviews={reviews}
                    />
                  ))}
                </div>
              </section>

              {/* Master Craftsmanship Brand Value Showcase */}
              <section className="bg-neutral-950 py-20 border-y border-neutral-900">
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                  
                  {/* Visual Left Frame */}
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-transparent to-transparent z-10" />
                    <img 
                      src="https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80" 
                      alt="Luxury watch gear mechanics close-up" 
                      className="w-full h-96 object-cover rounded border border-neutral-900 filter brighness-95 contrast-125"
                      referrerPolicy="no-referrer"
                    />

                    {/* Float specification card */}
                    <div className="absolute right-6 bottom-6 bg-black border border-amber-500/20 p-4 rounded shadow-2xl z-20 max-w-xs backdrop-blur-sm select-none">
                      <span className="block text-amber-400 text-[10px] uppercase font-mono tracking-widest mb-1">VEYN-X CHRONOGRAPH</span>
                      <p className="text-xs text-neutral-400 leading-normal font-light">
                        "Every sweep of our hands is choreographed by decades of Swiss precision."
                      </p>
                    </div>
                  </div>

                  {/* Copy Right Block */}
                  <div className="flex flex-col select-none">
                    <span className="text-amber-500 font-mono text-[10px] uppercase tracking-[0.25em] mb-3">Atelier Standards</span>
                    <h3 className="text-3xl font-black uppercase text-white tracking-wide mb-6 leading-tight">
                      CALIBRATED FOR SECURE PROVENANCE
                    </h3>
                    <p className="text-neutral-400 text-xs sm:text-sm leading-relaxed mb-6 font-light">
                      At VEYN-X, we reject low-quality mass assembly. Every model represents horological history, featuring case sizes engineered from Oystersteel, titanium, or 18ct yellow gold, and houses precise automatic mechanisms verified under 48-hour pressure-testing.
                    </p>
                    
                    <ul className="space-y-4 text-xs font-semibold uppercase tracking-wider text-neutral-300">
                      <li className="flex items-center gap-2">
                        <CheckCircle size={15} className="text-amber-400" />
                        Microscope Calibration Checks
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle size={15} className="text-amber-400" />
                        Laser Case-Polish and Scratch Protection
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle size={15} className="text-amber-400" />
                        Complimentary Escrow cargo dispatches
                      </li>
                    </ul>
                  </div>

                </div>
              </section>

              {/* Customer FAQs section */}
              <section className="max-w-4xl mx-auto px-6 py-12">
                <div className="text-center mb-10 select-none">
                  <p className="text-[10px] font-mono tracking-widest text-amber-500 uppercase">Interactive Help Center</p>
                  <h3 className="text-2xl font-black tracking-wide uppercase text-white mt-1">Frequently Asked Questions</h3>
                </div>

                <div className="space-y-4">
                  {faqs.map((faq, i) => (
                    <div key={i} className="bg-neutral-950 border border-neutral-900 rounded overflow-hidden">
                      <button
                        onClick={() => setOpenFaqIndex(openFaqIndex === i ? null : i)}
                        className="w-full flex items-center justify-between text-left p-4 cursor-pointer text-sm font-semibold text-white tracking-wide uppercase hover:text-amber-400 transition-colors"
                      >
                        <span className="flex items-center gap-1.5 leading-tight"><HelpCircle size={14} className="text-amber-500 shrink-0" /> {faq.question}</span>
                        <ChevronDown size={14} className={`text-neutral-500 shrink-0 transition-transform ${openFaqIndex === i ? 'rotate-180 text-amber-400' : ''}`} />
                      </button>
                      
                      <AnimatePresence>
                        {openFaqIndex === i && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                          >
                            <p className="px-4 pb-4 pt-1 text-xs text-neutral-400 leading-relaxed font-light border-t border-neutral-900/45">
                              {faq.answer}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>
              </section>

              {/* What Our Customers Say section - requested home review highlights */}
              <section className="max-w-7xl mx-auto px-6 py-12 border-t border-neutral-900 select-none">
                <div className="text-center mb-12">
                  <span className="text-[10px] font-mono text-amber-500 uppercase tracking-[0.25em] mb-1.5 block">True Experience Logs</span>
                  <h3 className="text-2xl md:text-3xl font-black tracking-wide uppercase text-white">What Our Customers Say</h3>
                  <div className="h-[1px] w-12 bg-amber-500/50 mx-auto mt-4" />
                </div>

                {reviews.length === 0 ? (
                  <p className="text-neutral-500 text-xs font-mono text-center uppercase py-8">Auditing customer reference list...</p>
                ) : (
                  <div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {reviews.slice(0, 3).map((rev) => (
                        <div 
                          key={rev.id} 
                          className="bg-neutral-950 border border-neutral-900 p-5 rounded hover:border-amber-500/20 transition-all flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center gap-1 mb-3">
                              {Array.from({ length: 5 }).map((_, idx) => (
                                <Heart 
                                  key={idx} 
                                  size={10} 
                                  className={idx < rev.rating ? "fill-amber-500 text-amber-500" : "text-neutral-800"} 
                                />
                              ))}
                            </div>
                            <p className="text-neutral-300 text-[11px] leading-relaxed italic font-light mb-4">
                              "{rev.comment.substring(0, 110)}{rev.comment.length > 110 ? '...' : ''}"
                            </p>
                          </div>

                          <div className="border-t border-neutral-900/40 pt-3 flex items-center justify-between gap-2">
                            <div>
                              <strong className="block text-[10px] text-white uppercase tracking-wider">{rev.userName}</strong>
                              <span className="block text-[8px] font-mono text-neutral-600 uppercase">{new Date(rev.createdAt).toLocaleDateString()}</span>
                            </div>
                            
                            <span className="text-[8px] font-mono text-amber-500/70 border border-amber-500/15 rounded bg-amber-500/5 px-1.5 py-0.5 uppercase">
                              Verified
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="text-center mt-10">
                      <button
                        onClick={() => setActiveTab('reviews')}
                        className="inline-flex items-center gap-2 border border-amber-500/25 hover:border-amber-400 text-amber-400 hover:text-amber-300 font-mono text-[10px] font-extrabold uppercase tracking-widest py-3 px-8 rounded transition-all cursor-pointer bg-amber-500/5"
                      >
                        Explore All Verified Testimonials
                        <ChevronDown size={12} className="-rotate-90 text-amber-500" />
                      </button>
                    </div>
                  </div>
                )}
              </section>

            </motion.div>
          )}

          {activeTab === 'shop' && (
            <motion.div
              key="shop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-7xl mx-auto px-6 py-8"
            >
              {/* Shop Header banner */}
              <div className="border-b border-neutral-900 pb-6 mb-8 text-center select-none">
                <p className="text-amber-500 text-[10px] font-mono tracking-widest uppercase mb-1">VEYN-X Salon Vault</p>
                <h2 className="text-3xl font-black uppercase text-white tracking-wide">THE LUXURY COLLECTION</h2>
                <p className="text-xs text-neutral-500 max-w-md mx-auto leading-relaxed mt-2 font-light">Custom tune our database filter arrays below to locate your prospective mechanical watch reference model.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Advanced Database Filters Sidebar */}
                <div className="lg:col-span-3 bg-neutral-950 border border-neutral-900 p-5 rounded space-y-6 text-xs text-white">
                  
                  <div className="flex items-center justify-between border-b border-neutral-900 pb-3">
                    <span className="font-extrabold uppercase tracking-widest text-[10.5px] flex items-center gap-1.5 text-neutral-200">
                      <Filter size={12} className="text-amber-500" />
                      Filter Engine
                    </span>
                    <button
                      onClick={() => {
                        setSelectedCategory("All");
                        setPriceRange(100000);
                        setStockOnly(false);
                        setSelectedTag("All");
                      }}
                      className="text-[9px] font-mono uppercase tracking-wider text-neutral-500 hover:text-amber-400 transition-colors cursor-pointer"
                    >
                      Reset All
                    </button>
                  </div>

                  {/* Category choices */}
                  <div>
                    <h4 className="font-bold uppercase tracking-wider text-[10px] text-amber-500 mb-3">Atelier Class</h4>
                    <div className="flex flex-col gap-2">
                      {["All", "Men's Watches", "Women's Watches", "Couple Watches", "Premium Collection"].map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setSelectedCategory(cat)}
                          className={`text-left py-1 px-1.5 rounded transition-all flex items-center justify-between uppercase text-[10px] tracking-wide cursor-pointer font-semibold ${selectedCategory === cat ? 'bg-amber-600/10 text-amber-400 border border-amber-500/25' : 'text-neutral-400 border border-transparent hover:text-white'}`}
                        >
                          <span>{cat}</span>
                          <span className="text-[8px] font-mono text-neutral-600">
                            {cat === "All" ? watches.length : watches.filter(w => w.category === cat).length}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Watch Status Tag */}
                  <div>
                    <h4 className="font-bold uppercase tracking-wider text-[10px] text-amber-500 mb-3">Release Tag</h4>
                    <div className="flex flex-col gap-2">
                      {["All", "New Arrivals", "Best Sellers"].map((tag) => (
                        <button
                          key={tag}
                          onClick={() => setSelectedTag(tag)}
                          className={`text-left py-1 px-1.5 rounded uppercase text-[10px] tracking-wide cursor-pointer font-semibold ${selectedTag === tag ? 'bg-amber-600/5 text-amber-400 border border-amber-500/15' : 'text-neutral-400 border border-transparent hover:text-white'}`}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Price Scale Slide - requested: Price filter */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-bold uppercase tracking-wider text-[10px] text-amber-500">Max Budget Scale</h4>
                      <span className="font-mono text-[10.5px] font-bold text-neutral-200">Rs. {priceRange.toLocaleString()}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100000}
                      step={1000}
                      value={priceRange}
                      onChange={(e) => setPriceRange(Number(e.target.value))}
                      className="w-full accent-amber-500 cursor-pointer h-1.5 bg-neutral-900 rounded"
                    />
                    <div className="flex justify-between text-[8px] font-mono text-neutral-600 uppercase mt-1">
                      <span>Rs. 0</span>
                      <span>Rs. 50,000</span>
                      <span>Rs. 100,000</span>
                    </div>
                  </div>

                  {/* Security Stock Toggle */}
                  <div className="pt-2 border-t border-neutral-900">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={stockOnly}
                        onChange={(e) => setStockOnly(e.target.checked)}
                        className="accent-amber-500"
                      />
                      <span className="text-[10px] font-bold text-neutral-300 uppercase">Available stock Only</span>
                    </label>
                  </div>

                </div>

                {/* Catalog Products Display Grid */}
                <div className="lg:col-span-9">
                  {filteredWatches.length === 0 ? (
                    <div className="bg-neutral-950 border border-neutral-900 rounded p-12 text-center text-neutral-500">
                      <Search size={36} className="text-neutral-800 mx-auto mb-4" />
                      <p className="text-sm font-mono uppercase tracking-widest text-neutral-500">Zero matches matched your parameters</p>
                      <button
                        onClick={() => {
                          setSelectedCategory("All");
                          setPriceRange(100000);
                          setStockOnly(false);
                          setSearchQuery("");
                          setSelectedTag("All");
                        }}
                        className="mt-4 text-amber-400 font-bold uppercase tracking-wider text-[10px] border border-neutral-850 px-3 py-1.5 rounded hover:bg-neutral-900 cursor-pointer"
                      >
                        Wipe Filter Specifications
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredWatches.map(watch => (
                        <WatchCard
                          key={watch.id}
                          watch={watch}
                          onViewDetails={(w) => setSelectedWatch(w)}
                          onAddToCart={handleAddToCart}
                          onInstantBuy={handleInstantBuy}
                          onToggleWishlist={handleToggleWishlist}
                          isWishlisted={wishlist.some(item => item.id === watch.id)}
                          reviews={reviews}
                        />
                      ))}
                    </div>
                  )}
                </div>

              </div>
            </motion.div>
          )}

          {activeTab === 'reviews' && (
            <motion.div
              key="reviews"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <CustomerReviews reviews={reviews} />
            </motion.div>
          )}

          {activeTab === 'admin' && (
            <motion.div
              key="admin"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {user?.isAdmin ? (
                <AdminPanel
                  watches={watches}
                  orders={orders}
                  reviews={reviews}
                  onRefreshData={loadAllData}
                  user={user}
                />
              ) : (
                <AdminLogin onLoginSuccess={(u) => setUser(u)} />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Brand Footer Policies and Contact Details */}
      <Footer onOpenPolicy={(type) => setPolicyType(type)} />

      {/* --- FLOATING DIALOGS & OVERLAY PANELS --- */}

      {/* Watch Detail overlay frame */}
      <ProductDetailModal
        watch={selectedWatch}
        onClose={() => setSelectedWatch(null)}
        onAddToCart={handleAddToCart}
        onInstantBuy={handleInstantBuy}
        user={user}
        onOpenLogin={() => {
          // Trigger drop-down menu representation on header
          alert("Please open the 'Boutique Member' profile tab inside the global header above to login as Guest Customer or Store Admin.");
        }}
      />

      {/* Off-canvas Cart Checkout Slider Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        user={user}
        onSuccessOrder={(orderId) => {
          setSuccessOrderId(orderId);
          loadAllData(); // reload statistics and stock levels!
        }}
      />

      {/* Luxury Wishlist Overlay Dashboard */}
      <AnimatePresence>
        {isWishlistOpen && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-neutral-950 border border-neutral-800 rounded p-6 max-w-xl w-full text-white shadow-2xl relative"
            >
              <button 
                onClick={() => setIsWishlistOpen(false)}
                className="absolute top-4 right-4 p-1.5 rounded-full bg-neutral-900 border border-neutral-800 hover:border-amber-500/20 text-neutral-400 hover:text-white transition-colors cursor-pointer"
              >
                <X size={15} />
              </button>

              <h4 className="font-bold uppercase tracking-widest text-xs text-amber-400 mb-5 flex items-center gap-2 border-b border-neutral-900 pb-3">
                <Heart size={14} className="fill-amber-500" />
                Your private wish reserve
              </h4>

              <div className="space-y-4 max-h-72 overflow-y-auto pr-2">
                {wishlist.length === 0 ? (
                  <p className="text-xs text-neutral-500 py-8 text-center italic">No prospective luxury timepieces saved to your wishlist portfolio.</p>
                ) : (
                  wishlist.map(w => (
                    <div key={w.id} className="flex gap-3 justify-between items-center p-2.5 border border-neutral-900/40 bg-neutral-905 rounded">
                      <div className="flex gap-2 items-center">
                        <img src={w.imageUrl} alt="" className="w-12 h-12 rounded object-cover border border-neutral-800" />
                        <div>
                          <p className="font-bold text-xs uppercase text-white leading-tight">{w.name}</p>
                          <span className="text-[10px] font-mono text-amber-500 leading-none">${w.price.toLocaleString()}</span>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => { handleAddToCart(w); setIsWishlistOpen(false); }}
                          className="px-2.5 py-1.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 rounded uppercase font-bold tracking-wider text-[9px] text-white"
                        >
                          To Bag
                        </button>
                        <button
                          onClick={() => handleToggleWishlist(w)}
                          className="text-neutral-500 hover:text-red-400 p-1 transition-colors"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setIsWishlistOpen(false)}
                  className="bg-white hover:bg-neutral-200 text-black font-extrabold uppercase tracking-widest text-[10px] py-2 px-5 rounded cursor-pointer"
                >
                  Return to Salon
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Order Complete Success Alert Popup */}
      <AnimatePresence>
        {successOrderId && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="max-w-md w-full bg-neutral-950 border border-amber-500/20 p-6 rounded text-center text-white relative shadow-2xl font-mono"
            >
              <CheckCircle size={48} className="text-emerald-500 mx-auto mb-4 stroke-[1.5]" />
              
              <h3 className="text-lg font-black uppercase text-white tracking-wider mb-2">ORDER SECURITIES LODGED</h3>
              <p className="text-xs text-neutral-400 leading-relaxed font-light mb-6">
                Your luxury timepiece coordinates have been securely saved to our database ledger. COMPLIMENTARY armoured logistics shipping schedules are currently calculating.
              </p>

              <div className="p-4 bg-neutral-900 border border-neutral-850 rounded mb-6 text-xs">
                <span className="block text-[9px] text-neutral-500 uppercase tracking-widest">Atelier Ledger Reference Code</span>
                <strong className="text-amber-400 font-extrabold text-base uppercase select-all tracking-wider mt-1 block">
                  {successOrderId}
                </strong>
              </div>

              <button
                onClick={() => setSuccessOrderId(null)}
                className="w-full bg-gradient-to-r from-amber-600 to-yellow-500 text-neutral-950 hover:brightness-110 font-bold uppercase py-3 rounded text-xs tracking-widest cursor-pointer transition-colors"
              >
                Close Secure Confirmation
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Policy overlay modal popup */}
      <AnimatePresence>
        {policyType && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 selection:bg-amber-500 selection:text-black">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-neutral-950 border border-neutral-800 rounded p-6 max-w-2xl w-full text-white shadow-2xl relative"
            >
              <button 
                onClick={() => setPolicyType(null)}
                className="absolute top-4 right-4 p-1.5 rounded-full bg-neutral-940 border border-neutral-850 hover:border-amber-505 text-neutral-400 hover:text-white transition-colors cursor-pointer"
              >
                <X size={15} />
              </button>

              {policyType === 'shipping' && (
                <div>
                  <h3 className="font-extrabold text-sm text-amber-400 uppercase tracking-widest border-b border-neutral-900 pb-3 mb-4 flex items-center gap-2">
                    <Truck size={14} /> VEYN-X ARMORED OUTFLOW LOGISTICS SHIPPING
                  </h3>
                  <div className="text-xs text-neutral-400 leading-relaxed space-y-4 font-light overflow-y-auto max-h-80 pr-2">
                    <p>
                      <strong>1. Complementary Armored Carrier</strong><br />
                      Every timepiece dispatch is completed utilizing our dedicated private armored transit vehicles globally. We insure 100% of the watch's retail valuation throughout cargo custody and delivery transitions. There are zero logistics fees charged to our salon customers.
                    </p>
                    <p>
                      <strong>2. Identity Verification Guidelines</strong><br />
                      To protect financial integrity, couriers will strictly request a digital passport, matched order ledger code (e.g. VYN-ORD-******), and active phone confirmation at delivery. Delivery cannot be accepted by standard third-party reception desks.
                    </p>
                    <p>
                      <strong>3. Delivery Timelines</strong><br />
                      Due to pressure screening, mechanics verification, and logbook registries, domestic dispatches require 1-2 business days, while secured global dispatches arrive in 3-5 business days. Safe tracking coordinates will be sent to your verified Email address.
                    </p>
                  </div>
                </div>
              )}

              {policyType === 'refund' && (
                <div>
                  <h3 className="font-extrabold text-sm text-amber-400 uppercase tracking-widest border-b border-neutral-900 pb-3 mb-4 flex items-center gap-2">
                    <Award size={14} /> VEYN-X ESCROW GUARANTEE & RETURN POLICIES
                  </h3>
                  <div className="text-xs text-neutral-400 leading-relaxed space-y-4 font-light overflow-y-auto max-h-80 pr-2">
                    <p>
                      <strong>1. Strict Escrow Protection</strong><br />
                      When an order is submitted, the transaction funds are held in specialized client escrow chambers. Your transaction value is only released to our accounting books once the armored carrier delivers the product, and you acknowledge satisfaction.
                    </p>
                    <p>
                      <strong>2. 30-Day Sealed Returns</strong><br />
                      Undamaged chronometers with intact VEYN-X security heat-vacuum seals can be returned within 30 days of arrival for a full refund or trade allowance. If the security seal enclosing the watch chassis is punctured, a restocking appraisal deduction of 10% applies.
                    </p>
                    <p>
                      <strong>3. Refund Outflow</strong><br />
                      Refund wire balances are returned to the source customer's bank account within 48 hours of inventory receipt and technical mechanics audit.
                    </p>
                  </div>
                </div>
              )}

              {policyType === 'about' && (
                <div>
                  <h3 className="font-extrabold text-sm text-amber-400 uppercase tracking-widest border-b border-neutral-900 pb-3 mb-4 flex items-center gap-2">
                    <Sparkles size={14} /> THE CHRONOMETRY STORY OF VEYN-X
                  </h3>
                  <div className="text-xs text-neutral-400 leading-relaxed space-y-4 font-light overflow-y-auto max-h-80 pr-2">
                    <p>
                      Founded under a simple philosophy: "Authenticity is the ultimate luxury." VEYN-X began in 1994 as small independent horology watchmakers in Basel, caliber-tuning and polishing luxury escape-wheels.
                    </p>
                    <p>
                      As modern digitisation evolved, we established VEYN-XShop, an exclusive global marketplace securing hard-to-source chronometers. We eliminate gray-market deception, proxying direct-from-source luxury assets securely.
                    </p>
                    <p>
                      With coordinates in Zurich and major capitals, we sustain the timeless craftsmanship of fine mechanical gearwork, assisting elite clients to build robust watch collection assets.
                    </p>
                  </div>
                </div>
              )}

              {policyType === 'contact' && (
                <div>
                  <h3 className="font-extrabold text-sm text-amber-400 uppercase tracking-widest border-b border-neutral-900 pb-3 mb-4 flex items-center gap-2">
                    <MapPin size={14} /> CONTACT THE BOUTIQUE CHANNELS
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                    
                    {/* Contacts layout info */}
                    <div className="space-y-4 font-light text-xs text-neutral-400">
                      <p className="flex items-center gap-3 text-white font-semibold">
                        <Phone size={15} className="text-amber-500 shrink-0" />
                        <span>Direct Phone: 03715690160</span>
                      </p>
                      <p className="flex items-center gap-3 text-white font-semibold">
                        <Mail size={15} className="text-amber-500 shrink-0" />
                        <span>Support Email: uk707357@gmail.com</span>
                      </p>
                      <p className="flex items-center gap-3">
                        <MapPin size={15} className="text-amber-400 shrink-0" />
                        <span>محله کمال خېل، پوسټ افېس کرنل شیر کلی، اسوتا تحصیل رازړ، ضلع صوابی</span>
                      </p>
                      
                      <div className="bg-neutral-900 border border-neutral-850 p-3 rounded">
                        <span className="block text-[9px] font-mono text-amber-500 uppercase tracking-[0.2em] mb-1">VIP Consultation Hours</span>
                        <p className="text-[11px] leading-relaxed">
                          Mon - Sat: 09:00 AM  - 06:00 PM <br />
                          Exclusive Client Line is operational 24/7.
                        </p>
                      </div>
                    </div>

                    {/* Interactive messages form */}
                    <form onSubmit={handleContactSubmit} className="space-y-3 bg-black/40 p-4 border border-neutral-900 rounded">
                      <h4 className="font-bold text-[10px] uppercase text-white tracking-wider">Lodge Callback Request</h4>
                      
                      {contactSuccess ? (
                        <div className="p-3 bg-emerald-950/20 border border-emerald-500/20 text-emerald-400 text-xs rounded text-center">
                          Message dispatched. Our concierge desk will signal contact shortly.
                        </div>
                      ) : (
                        <>
                          <input
                            type="text"
                            required
                            placeholder="Your Name"
                            value={contactName}
                            onChange={(e) => setContactName(e.target.value)}
                            className="w-full bg-neutral-900 border border-neutral-800 rounded py-2 px-3 text-xs text-white placeholder-neutral-500 focus:outline-none"
                          />
                          <input
                            type="email"
                            required
                            placeholder="Email Address"
                            value={contactEmail}
                            onChange={(e) => setContactEmail(e.target.value)}
                            className="w-full bg-neutral-900 border border-neutral-800 rounded py-2 px-3 text-xs text-white placeholder-neutral-500 focus:outline-none"
                          />
                          <textarea
                            required
                            rows={3}
                            placeholder="Enquire regarding custom watch search..."
                            value={contactMessage}
                            onChange={(e) => setContactMessage(e.target.value)}
                            className="w-full bg-neutral-900 border border-neutral-800 rounded py-2 px-3 text-xs text-white placeholder-neutral-500 focus:outline-none resize-none"
                          />

                          <button
                            type="submit"
                            className="w-full bg-gradient-to-r from-amber-600 to-yellow-500 text-black font-extrabold text-[10px] tracking-widest uppercase py-2.5 rounded transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <Send size={11} className="stroke-[2.5]" /> Send Message Dispatch
                          </button>
                        </>
                      )}
                    </form>

                  </div>
                </div>
              )}

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setPolicyType(null)}
                  className="bg-neutral-800 hover:bg-neutral-700 text-white font-extrabold uppercase tracking-widest text-[9px] py-1.5 px-4 rounded cursor-pointer"
                >
                  Close Document
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
