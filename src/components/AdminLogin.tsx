import React, { useState } from 'react';
import { apiAuth } from '../firebase';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Lock, 
  Mail, 
  ShieldCheck, 
  ShieldAlert, 
  Sparkles, 
  ChevronRight, 
  Loader2, 
  UserPlus, 
  KeyRound,
  FileKey
} from 'lucide-react';

interface AdminLoginProps {
  onLoginSuccess: (user: any) => void;
}

export default function AdminLogin({ onLoginSuccess }: AdminLoginProps) {
  const [isSetupMode, setIsSetupMode] = useState<boolean>(false);
  
  // Inputs
  const [email, setEmail] = useState<string>('softwareenjineer4@gmail.com');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  
  // UI states
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg("Please populate both the email coordinates and admin access password.");
      return;
    }

    if (isSetupMode && password !== confirmPassword) {
      setErrorMsg("Admin passwords do not match. Please verify your keys.");
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      if (isSetupMode) {
        // Admin Account Setup Process
        const user = await apiAuth.registerAdmin(email, password);
        setSuccessMsg("Default Admin account setup completed successfully! Redirecting you to the central vault...");
        setTimeout(() => {
          onLoginSuccess(user);
        }, 1500);
      } else {
        // Standard Admin Login
        const user = await apiAuth.loginWithEmailAndPassword(email, password);
        setSuccessMsg("Administrative credentials verified. Synchronizing securely...");
        setTimeout(() => {
          onLoginSuccess(user);
        }, 1200);
      }
    } catch (err: any) {
      setErrorMsg(err.message || "An authentication error transpired inside the server.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-12" id="admin-login-flow-container">
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-neutral-950 border border-amber-500/15 rounded-lg p-8 shadow-2xl relative overflow-hidden"
      >
        {/* Subtle Luxury Glowing Background Graphic */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />

        {/* Head Segment */}
        <div className="text-center mb-6">
          <div className="mx-auto w-12 h-12 border border-amber-500/30 rounded-full flex items-center justify-center bg-neutral-900 mb-3" id="admin-shield-indicator">
            {isSetupMode ? (
              <UserPlus className="text-amber-500" size={22} />
            ) : (
              <ShieldCheck className="text-amber-500 animate-pulse" size={22} />
            )}
          </div>
          <h2 className="text-lg font-bold tracking-[0.15em] text-white uppercase font-sans">
            {isSetupMode ? "Atelier Setup Portal" : "Admin Security Vault"}
          </h2>
          <p className="text-[10px] font-mono tracking-widest text-amber-500/70 uppercase mt-1">
            {isSetupMode ? "Admin Account Configuration" : "Email & Password Authentication"}
          </p>
        </div>

        {/* Error/Success Alert Banners */}
        <AnimatePresence mode="wait">
          {errorMsg && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-red-950/40 border border-red-500/30 text-red-200 p-3 rounded mb-4 text-[11px] leading-relaxed flex items-start gap-2"
              id="admin-login-error"
            >
              <ShieldAlert size={14} className="text-red-500 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </motion.div>
          )}

          {successMsg && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-emerald-950/40 border border-emerald-500/30 text-emerald-200 p-3 rounded mb-4 text-[11px] leading-relaxed flex items-start gap-2"
              id="admin-login-success"
            >
              <Sparkles size={14} className="text-emerald-400 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-mono font-bold tracking-wider text-neutral-400 uppercase mb-1.5">
              Username or Email
            </label>
            <div className="relative">
              <input
                type="email"
                required
                disabled={isLoading}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Username or Password"
                className="w-full bg-neutral-900 border border-neutral-850 rounded py-2.5 pl-9 pr-3 text-xs text-white focus:outline-none focus:border-amber-500/40 transition-colors font-mono"
                id="admin-email-field"
              />
              <Mail className="absolute left-3 top-3 text-neutral-500" size={13} />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono font-bold tracking-wider text-neutral-400 uppercase mb-1.5">
              Admin Access Password
            </label>
            <div className="relative">
              <input
                type="password"
                required
                disabled={isLoading}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isSetupMode ? "Assign a strong password" : "Enter your access key"}
                className="w-full bg-neutral-900 border border-neutral-850 rounded py-2.5 pl-9 pr-3 text-xs text-white focus:outline-none focus:border-amber-500/40 transition-colors font-mono"
                id="admin-password-field"
              />
              <Lock className="absolute left-3 top-3 text-neutral-500" size={13} />
            </div>
          </div>

          {isSetupMode && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="space-y-4"
            >
              <div>
                <label className="block text-[10px] font-mono font-bold tracking-wider text-neutral-400 uppercase mb-1.5">
                  Confirm Admin Password
                </label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    disabled={isLoading}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Verify assigned password"
                    className="w-full bg-neutral-900 border border-neutral-850 rounded py-2.5 pl-9 pr-3 text-xs text-white focus:outline-none focus:border-amber-500/40 transition-colors font-mono"
                    id="admin-confirm-password-field"
                  />
                  <KeyRound className="absolute left-3 top-3 text-neutral-500" size={13} />
                </div>
              </div>
              
              <div className="p-3 bg-amber-950/10 border border-amber-500/10 rounded text-[10px] text-amber-500/90 font-mono leading-relaxed space-y-1">
                <p className="font-bold uppercase tracking-wider text-amber-400">🚨 Setup Instructions:</p>
                <p>Only authorized emails can bypass Firestore system rule decodes.</p>
                <p>Emails configured in security rules:</p>
                <ul className="list-disc pl-4 space-y-0.5 mt-1 text-white">
                  <li>softwareenjineer4@gmail.com (Your active email)</li>
                  <li>uk707357@gmail.com</li>
                </ul>
              </div>
            </motion.div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-amber-600 hover:bg-amber-500 text-black text-xs font-bold uppercase tracking-widest py-3 rounded transition-colors duration-300 flex items-center justify-center gap-2 cursor-pointer mt-6"
            id="admin-submit-btn"
          >
            {isLoading ? (
              <Loader2 className="animate-spin text-black" size={14} />
            ) : isSetupMode ? (
              <>
                <span>Configure Authorized Admin</span>
                <Sparkles size={13} className="text-black" />
              </>
            ) : (
              <>
                <span>Aunthenticate Coordinates</span>
                <ChevronRight size={13} className="text-black" />
              </>
            )}
          </button>
        </form>

        {/* Dynamic Mode Switcher */}
        <div className="mt-6 pt-4 border-t border-neutral-900 text-center flex flex-col gap-2">
          <button
            type="button"
            disabled={isLoading}
            onClick={() => {
              setIsSetupMode(!isSetupMode);
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            className="text-[10px] font-mono text-amber-400 hover:text-amber-300 uppercase tracking-widest transition-colors flex items-center justify-center gap-1.5 mx-auto"
            id="admin-login-mode-toggle"
          >
            {isSetupMode ? (
              <>
                <FileKey size={11} />
                <span>Return to secure Login gate</span>
              </>
            ) : (
              <>
                <UserPlus size={11} />
                <span>Perform Default Admin Setup Process</span>
              </>
            )}
          </button>
          
          <p className="text-[9px] text-neutral-500 font-mono">
            {isSetupMode ? 
              "Secure authentication credentials saved securely within Firestore and Auth registers." :
              "Default administrative credential setup available for first-time onboarding."}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
