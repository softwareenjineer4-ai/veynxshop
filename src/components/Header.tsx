import React, { useState } from 'react';
import { Search, ShoppingBag, Heart, User, Sparkles, LogOut, ShieldAlert, KanbanSquare, Sun, Moon } from 'lucide-react';
import { apiAuth } from '../firebase';
import { CartItem, Watch } from '../types';

interface HeaderProps {
  cart: CartItem[];
  wishlist: Watch[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onNavigateToShop: (category?: string) => void;
  onNavigateToHome: () => void;
  onOpenPolicy: (type: 'shipping' | 'refund' | 'about' | 'contact') => void;
  user: any;
  setUser: (user: any) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export default function Header({
  cart,
  wishlist,
  searchQuery,
  setSearchQuery,
  onOpenCart,
  onOpenWishlist,
  onNavigateToShop,
  onNavigateToHome,
  onOpenPolicy,
  user,
  setUser,
  activeTab,
  setActiveTab,
  theme,
  onToggleTheme
}: HeaderProps) {
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const cartItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const handleLoginGoogle = async () => {
    try {
      const loggedUser = await apiAuth.loginWithGoogle();
      setUser(loggedUser);
      setShowUserDropdown(false);
    } catch (e) {
      console.error(e);
    }
  };

  const handleLoginAsCustomer = () => {
    const cust = apiAuth.loginAsCustomer();
    setUser(cust);
    setShowUserDropdown(false);
  };

  const handleLoginAsAdmin = () => {
    setShowUserDropdown(false);
    // Switch directly to Admin tab where they must log in securely with email and password
    setActiveTab('admin');
  };

  const handleLogout = async () => {
    await apiAuth.logout();
    setUser(null);
    setShowUserDropdown(false);
    if (activeTab === 'admin') {
      setActiveTab('home');
    }
  };

  return (
    <header className="bg-black/95 sticky top-0 z-50 border-b border-amber-500/10 backdrop-blur-md px-6 py-4 font-sans text-white">
      {/* Dynamic Gold Gradient Header Line */}
      <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-amber-600 via-yellow-400 to-amber-600 shadow-lg" />

      <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-4 items-center justify-between">
        
        {/* Brand Logo & Tag */}
        <div 
          onClick={() => { onNavigateToHome(); setActiveTab('home'); }}
          className="flex items-center gap-3 cursor-pointer group"
        >
          {/* Creative Interactive Gold Crest Logo */}
          <div className="relative w-10 h-10 border border-amber-500/40 rounded-full flex items-center justify-center overflow-hidden transition-all duration-300 group-hover:border-amber-400">
            <div className="absolute inset-0 bg-neutral-900 group-hover:scale-105 transition-transform" />
            <span className="relative font-mono font-bold text-amber-400 text-lg tracking-tighter">VX</span>
            <div className="absolute inset-x-0 bottom-0 h-[3px] bg-amber-500" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl font-black tracking-[0.18em] uppercase transition-colors group-hover:text-amber-400">
              VEYN<span className="text-amber-500">-</span>X
            </h1>
            <p className="text-[9px] font-mono tracking-widest text-amber-500/70 -mt-0.5 uppercase">Luxury Atelier</p>
          </div>
        </div>

        {/* Global Shop Navbar Navigation Links */}
        <nav className="flex items-center gap-6 text-xs font-semibold tracking-widest uppercase text-neutral-400">
          <button 
            onClick={() => { onNavigateToHome(); setActiveTab('home'); }} 
            className={`cursor-pointer transition-colors hover:text-amber-400 ${activeTab === 'home' ? 'text-amber-400 border-b border-amber-500/30 pb-1' : ''}`}
          >
            Home
          </button>
          
          <button 
            onClick={() => { onNavigateToShop(); setActiveTab('shop'); }} 
            className={`cursor-pointer transition-colors hover:text-amber-400 ${activeTab === 'shop' ? 'text-amber-400 border-b border-amber-500/30 pb-1' : ''}`}
          >
            Salon Shop
          </button>

          <button 
            onClick={() => setActiveTab('reviews')} 
            className={`cursor-pointer transition-colors hover:text-amber-400 ${activeTab === 'reviews' ? 'text-amber-400 border-b border-amber-500/30 pb-1' : ''}`}
          >
            Reviews
          </button>

          <button 
            onClick={() => onOpenPolicy('about')}
            className="cursor-pointer transition-colors hover:text-amber-400"
          >
            Our Atelier
          </button>

          <button 
            onClick={() => onOpenPolicy('contact')}
            className="cursor-pointer transition-colors hover:text-amber-400"
          >
            Contact
          </button>

          {user?.isAdmin && (
            <button 
              onClick={() => setActiveTab('admin')} 
              className={`flex items-center gap-1.5 text-amber-400 font-bold hover:text-amber-300 cursor-pointer transition-colors ${activeTab === 'admin' ? 'border-b border-amber-400 pb-1' : ''}`}
            >
              <KanbanSquare size={13} />
              Admin Vault
            </button>
          )}
        </nav>

        {/* Search, Action Icons, Accounts */}
        <div className="flex items-center gap-4 w-full md:w-auto">
          
          {/* Luxe Search Bar */}
          <div className="relative flex-1 md:w-64 max-w-xs">
            <input 
              type="text" 
              placeholder="Search references..." 
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (activeTab !== 'shop') {
                  setActiveTab('shop'); // automatically switch to shop when typing search!
                }
              }}
              className="w-full bg-neutral-900 border border-neutral-800 focus:border-amber-500/30 rounded py-1.5 pl-3 pr-8 text-xs text-white placeholder-neutral-500 focus:outline-none focus:ring-0 transition-colors font-mono"
            />
            <Search size={14} className="absolute right-2.5 top-2.5 text-neutral-500" />
          </div>

          {/* Icon Controls */}
          <div className="flex items-center gap-3">
            {/* Wishlist Button */}
            <button 
              onClick={onOpenWishlist}
              className="relative p-2 text-neutral-400 hover:text-amber-400 transition-colors cursor-pointer"
              title="View Wishlist"
            >
              <Heart size={18} className={wishlist.length > 0 ? "fill-amber-500 text-amber-500" : ""} />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-amber-500 text-black text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center font-mono">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Shopping Bag Button */}
            <button 
              onClick={onOpenCart}
              className="relative p-2 text-neutral-400 hover:text-amber-400 transition-colors cursor-pointer"
              title="Cart Drawer"
            >
              <ShoppingBag size={18} />
              {cartItemsCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-white text-black text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center font-mono">
                  {cartItemsCount}
                </span>
              )}
            </button>

            {/* Theme Toggle Button */}
            <button 
              onClick={onToggleTheme}
              className="p-2 text-neutral-400 hover:text-amber-400 transition-colors cursor-pointer flex items-center justify-center"
              title={theme === 'light' ? "Switch to Dark luxury theme" : "Switch to Light clean layout"}
              id="theme-toggle-btn"
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            {/* User Account Portal */}
            <div className="relative">
              <button 
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="flex items-center gap-1.5 p-1.5 border border-neutral-800 rounded hover:border-amber-500/40 transition-colors cursor-pointer"
              >
                {user?.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName || "User"} className="w-5 h-5 rounded-full object-cover" />
                ) : (
                  <User size={15} className="text-neutral-400" />
                )}
                <span className="text-[10px] hidden lg:inline font-semibold text-neutral-300 tracking-wider">
                  {user ? (user.displayName || user.email || 'Boutique Member').split(' ')[0] : "Boutique Member"}
                </span>
              </button>

              {showUserDropdown && (
                <div className="absolute right-0 mt-2.5 w-60 bg-neutral-950 border border-neutral-800 rounded shadow-2xl p-4 text-white z-50 text-xs">
                  {user ? (
                    <div>
                      <div className="flex items-center gap-2 mb-3 pb-3 border-b border-neutral-900">
                        {user.photoURL && <img src={user.photoURL} alt="" className="w-8 h-8 rounded-full" />}
                        <div>
                          <p className="font-semibold text-white">{user.displayName || user.email?.split('@')[0] || "Boutique Member"}</p>
                          <p className="text-[10px] text-neutral-500 font-mono leading-none mt-0.5">{user.email}</p>
                          {user.isAdmin && (
                            <span className="inline-block bg-amber-950 text-amber-400 text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 mt-1 border border-amber-500/20 rounded">
                              Authorized Admin
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <button
                        onClick={() => { setActiveTab('shop'); setShowUserDropdown(false); }}
                        className="w-full text-left py-1.5 text-neutral-400 hover:text-white transition-colors"
                      >
                        Browse Collections
                      </button>

                      {user.isAdmin && (
                        <button
                          onClick={() => { setActiveTab('admin'); setShowUserDropdown(false); }}
                          className="w-full text-left py-1.5 text-amber-400 hover:text-amber-300 font-semibold transition-colors"
                        >
                          Launch Admin Vault
                        </button>
                      )}

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center justify-between mt-2 pt-2 border-t border-neutral-900 text-red-400 hover:text-red-300 transition-colors cursor-pointer"
                      >
                        <span>Sign Out Account</span>
                        <LogOut size={12} />
                      </button>
                    </div>
                  ) : (
                    <div>
                      <h4 className="font-semibold text-amber-400 text-xs tracking-wider mb-2">VEYN-X ATELIER LOGIN</h4>
                      <p className="text-[10px] text-neutral-400 mb-4 leading-relaxed">
                        Sign in to synchronize luxury wishlists, submit watch reviews, and secure order channels.
                      </p>
                      
                      {/* Interactive Sign-In triggers */}
                      <div className="flex flex-col gap-2">
                        <button
                          onClick={handleLoginGoogle}
                          className="w-full bg-neutral-900 hover:bg-neutral-800 text-white text-[11px] font-semibold py-2 px-3 border border-neutral-800 rounded transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <Sparkles size={11} className="text-amber-500" />
                          Sign In with Google
                        </button>

                        <button
                          onClick={handleLoginAsCustomer}
                          className="w-full bg-neutral-950 hover:bg-neutral-900 text-neutral-300 text-[10px] font-medium py-1.5 px-3 border border-neutral-900 rounded transition-colors cursor-pointer flex items-center justify-center gap-1"
                        >
                          Mock Customer Login
                        </button>

                        <button
                          onClick={handleLoginAsAdmin}
                          className="w-full bg-amber-950/20 hover:bg-amber-950/40 text-amber-400 text-[10px] font-bold py-1.5 px-3 border border-amber-500/20 rounded transition-colors cursor-pointer flex items-center justify-center gap-1"
                        >
                          <ShieldAlert size={11} />
                          Secure Admin Login Portal
                        </button>
                      </div>

                      <div className="mt-3.5 text-[9px] text-center text-neutral-500 font-mono leading-relaxed border-t border-neutral-900 pt-3">
                        Designated Admin: <br/><strong>uk707357@gmail.com</strong>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

          </div>

        </div>

      </div>
    </header>
  );
}
