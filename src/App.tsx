import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Coffee, 
  LayoutDashboard, 
  ClipboardList, 
  Package, 
  Users, 
  Sparkles, 
  Settings,
  Menu as MenuIcon,
  X,
  Bell,
  LogOut,
  WifiOff
} from 'lucide-react';
import { cn } from './lib/utils';
import { auth } from './lib/firebase';
import { onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { useOffline } from './hooks/useOffline';

import { Dashboard } from './components/Dashboard';
import { POS } from './components/POS';
import { AIMarketing } from './components/AIMarketing';
import { AIChatbot } from './components/AIChatbot';

// Views
const Inventory = () => <div className="p-4"><h1 className="text-2xl font-bold font-display">Inventory</h1></div>;
const Staff = () => <div className="p-4"><h1 className="text-2xl font-bold font-display">Staff & Attendance</h1></div>;
const CafeSettings = () => <div className="p-4"><h1 className="text-2xl font-bold font-display">Settings</h1></div>;

export default function App() {
  const [activeView, setActiveView] = useState<'dashboard' | 'pos' | 'inventory' | 'staff' | 'ai' | 'settings'>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const isOffline = useOffline();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoadingAuth(false);
    });
    return unsub;
  }, []);

  const handleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (e) {
      console.error(e);
    }
  };

  const handleLogout = () => signOut(auth);

  if (loadingAuth) {
    return <div className="flex h-screen items-center justify-center bg-zinc-950"><Coffee className="w-8 h-8 animate-pulse text-zinc-100" /></div>;
  }

  if (!user) {
    return (
      <div className="flex h-screen bg-zinc-950 items-center justify-center">
        {isOffline && (
          <div className="absolute top-0 left-0 right-0 bg-orange-500/10 text-orange-400 p-2 text-center text-sm font-bold flex items-center justify-center gap-2 z-50">
            <WifiOff className="w-4 h-4" /> You are offline. Please reconnect to sign in.
          </div>
        )}
        <div className="card-white max-w-sm w-full text-center">
          <div className="w-16 h-16 bg-amber-500 rounded-[16px] flex items-center justify-center mx-auto mb-6 shadow-[0_4px_20px_rgba(245,158,11,0.25)]">
            <Coffee className="text-zinc-950 w-8 h-8" />
          </div>
          <h1 className="text-[32px] leading-[1.1] font-[800] text-zinc-100 mb-2 font-display">BrewOS</h1>
          <p className="text-[16px] text-zinc-400 mb-8 leading-relaxed">The Cafe Operating System</p>
          <button onClick={handleLogin} disabled={isOffline} className="btn-primary w-full py-3">
            <svg className="w-5 h-5 bg-white rounded-full p-0.5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'pos', label: 'Orders & POS', icon: ClipboardList },
    { id: 'inventory', label: 'Inventory', icon: Package },
    { id: 'staff', label: 'Staff', icon: Users },
    { id: 'ai', label: 'AI Studio', icon: Sparkles },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const renderView = () => {
    switch (activeView) {
      case 'dashboard': return <Dashboard />;
      case 'pos': return <POS />;
      case 'inventory': return <Inventory />;
      case 'staff': return <Staff />;
      case 'ai': return <AIMarketing />;
      case 'settings': return <CafeSettings />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-zinc-950 overflow-hidden flex-col">
      {isOffline && (
        <div className="bg-orange-500/10 text-orange-400 px-4 py-2 text-center text-[13px] font-[600] flex items-center justify-center gap-2 border-b border-orange-500/10 z-50 shrink-0">
          <WifiOff className="w-4 h-4" /> 
          You are operating offline. Changes will auto-sync when connection is restored.
        </div>
      )}
      <div className="flex flex-1 overflow-hidden">
        {/* Mobile Sidebar Overlay */}
        <AnimatePresence>
          {isSidebarOpen && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
            />
          )}
        </AnimatePresence>

        {/* Sidebar */}
        <motion.aside 
          className={cn(
            "fixed inset-y-0 left-0 w-64 bg-zinc-900 border-r border-white/5 text-zinc-100 z-50 lg:static lg:block transform transition-transform duration-300 ease-in-out",
            isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
            isOffline ? "lg:mt-0" : ""
          )}
        >
          <div className="flex flex-col h-full">
            <div className="p-6 flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-500 rounded-[12px] flex items-center justify-center shadow-[0_4px_20px_rgba(245,158,11,0.25)]">
                <Coffee className="text-zinc-950 w-6 h-6" />
              </div>
              <span className="text-[18px] font-[800] text-zinc-100 tracking-tight font-display">BrewOS</span>
            </div>

            <nav className="flex-1 px-4 space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveView(item.id as any);
                    setIsSidebarOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3 rounded-[16px] transition-all group font-[500] text-[15px]",
                    activeView === item.id 
                      ? "bg-amber-500/10 text-amber-500 shadow-sm" 
                      : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
                  )}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>

            <div className="p-6 border-t border-white/5">
              <div className="bg-zinc-950 rounded-[16px] border border-white/5 p-4 flex items-center justify-between gap-3 group">
                <div className="flex bg-zinc-800 w-10 h-10 border border-white/10 overflow-hidden items-center justify-center rounded-full shrink-0">
                   {user.photoURL ? <img src={user.photoURL} alt="User" /> : <Users className="w-5 h-5 text-zinc-500" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[14px] font-[500] truncate text-zinc-100">{user.displayName || 'Cafe Staff'}</p>
                  <p className="text-[10px] uppercase font-[700] text-amber-500 tracking-[0.05em] truncate">Owner Mode</p>
                </div>
                <button onClick={handleLogout} className="p-2 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </motion.aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
          {/* Header */}
          <header className="h-16 flex items-center justify-between px-4 lg:px-8 bg-zinc-900 border-b border-white/5 sticky top-0 z-30">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 -ml-2 lg:hidden text-zinc-400 hover:text-zinc-100 transition-colors"
            >
              <MenuIcon className="w-6 h-6" />
            </button>

            <div className="flex-1 ml-4 lg:ml-0">
              <h2 className="text-[18px] font-[700] text-zinc-100 font-display">
                {navItems.find(i => i.id === activeView)?.label}
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <button className="p-2 text-zinc-400 hover:text-zinc-100 transition-colors relative">
                <Bell className="w-5 h-5" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-amber-500 rounded-full" />
              </button>
              <div className="h-8 w-px bg-white/10 mx-1" />
              <button className={cn("flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-[600] transition-colors",
                isOffline ? "bg-zinc-800 text-zinc-400 border border-white/5" : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
              )}>
                <div className={cn("w-2 h-2 rounded-full", isOffline ? "bg-zinc-500" : "bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]")} />
                {isOffline ? "Offline Mode" : "Live POS"}
              </button>
            </div>
          </header>

          {/* View Content */}
          <div className="flex-1 overflow-y-auto bg-zinc-950 relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeView}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="h-full"
              >
                {renderView()}
              </motion.div>
            </AnimatePresence>
            <AIChatbot />
          </div>
        </main>
      </div>
    </div>
  );
}
