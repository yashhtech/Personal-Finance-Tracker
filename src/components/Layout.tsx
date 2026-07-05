import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { useTheme } from '../hooks/useTheme';
import { 
  LayoutDashboard, 
  ArrowLeftRight, 
  PieChart, 
  PiggyBank, 
  TrendingUp, 
  FileText, 
  Wallet, 
  Settings as SettingsIcon, 
  User, 
  Sun, 
  Moon, 
  Bell, 
  Plus, 
  Search, 
  X, 
  ChevronLeft, 
  ChevronRight,
  TrendingDown,
  AlertCircle,
  Sparkles,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenQuickAdd: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ 
  children, 
  activeTab, 
  setActiveTab,
  onOpenQuickAdd
}) => {
  const { theme, toggleTheme } = useTheme();
  const { notifications, baseCurrency, changeBaseCurrency, dismissNotification, insights } = useFinance();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight },
    { id: 'budgets', label: 'Budgets', icon: PieChart },
    { id: 'savings', label: 'Savings Goals', icon: PiggyBank },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'accounts', label: 'Accounts', icon: Wallet },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  const currencies = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CAD', 'AUD'];

  return (
    <div className="min-h-screen bg-light-bg dark:bg-dark-bg text-neutral-800 dark:text-neutral-200 flex">
      {/* Background decorations for modern glassmorphism feel */}
      <div className="absolute top-0 left-1/4 w-[40rem] h-[40rem] bg-brand-500/5 dark:bg-brand-500/10 rounded-full blur-[100px] pointer-events-none z-0" />
      <div className="absolute bottom-0 right-1/4 w-[30rem] h-[30rem] bg-violet-500/5 dark:bg-violet-500/10 rounded-full blur-[80px] pointer-events-none z-0" />

      {/* Sidebar - Desktop */}
      <aside 
        className={`hidden md:flex flex-col z-20 border-r border-light-border dark:border-dark-border sticky top-0 h-screen transition-all duration-300 glass-effect ${
          isSidebarCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {/* Brand Logo */}
        <div className="p-6 flex items-center justify-between border-b border-light-border dark:border-dark-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-500 to-violet-600 flex items-center justify-center text-white shadow-md shadow-brand-500/20">
              <Sparkles className="w-5 h-5 animate-pulse-subtle" />
            </div>
            {!isSidebarCollapsed && (
              <motion.span 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-brand-500 via-violet-500 to-fuchsia-600 dark:from-brand-500 dark:to-violet-400 font-sans"
              >
                Aura Finance
              </motion.span>
            )}
          </div>
          <button 
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="p-1.5 rounded-lg hover:bg-neutral-200/50 dark:hover:bg-neutral-800/50 text-neutral-500 dark:text-neutral-400 hidden lg:block"
          >
            {isSidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all duration-200 relative ${
                  isActive 
                    ? 'text-white font-medium bg-gradient-to-r from-brand-600 to-violet-600 shadow-md shadow-brand-600/10' 
                    : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 hover:bg-neutral-200/40 dark:hover:bg-neutral-800/40'
                }`}
              >
                <Icon size={20} className={isActive ? 'text-white' : 'text-neutral-500 dark:text-neutral-400'} />
                {!isSidebarCollapsed && (
                  <span className="text-sm font-sans tracking-wide">{item.label}</span>
                )}
                {isActive && !isSidebarCollapsed && (
                  <motion.div 
                    layoutId="activeIndicator"
                    className="absolute right-2 w-1.5 h-6 rounded-full bg-white/70"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-light-border dark:border-dark-border">
          {!isSidebarCollapsed ? (
            <div className="flex items-center gap-3 p-2 rounded-xl bg-neutral-200/30 dark:bg-neutral-800/30 border border-neutral-300/10">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-400 to-violet-500 flex items-center justify-center font-bold text-white shadow-inner">
                JD
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold truncate">Jane Doe</p>
                <p className="text-[10px] text-neutral-500 dark:text-neutral-400 truncate">jane.doe@aura.co</p>
              </div>
            </div>
          ) : (
            <div className="w-10 h-10 mx-auto rounded-full bg-gradient-to-tr from-brand-400 to-violet-500 flex items-center justify-center font-bold text-white shadow-inner">
              JD
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 z-10 relative">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 glass-effect border-b border-light-border dark:border-dark-border py-4 px-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Mobile Menu Button */}
            <button 
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 rounded-xl hover:bg-neutral-200/50 dark:hover:bg-neutral-800/50"
            >
              <LayoutDashboard size={20} />
            </button>
            <h1 className="text-xl font-bold font-sans md:block hidden capitalize">
              {menuItems.find(item => item.id === activeTab)?.label || 'Dashboard'}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            {/* Currency Selector */}
            <div className="flex items-center gap-2 bg-neutral-200/40 dark:bg-neutral-800/40 border border-light-border dark:border-dark-border rounded-xl px-3 py-1.5">
              <span className="text-xs text-neutral-500 dark:text-neutral-400 font-semibold uppercase">Base:</span>
              <select 
                value={baseCurrency} 
                onChange={(e) => changeBaseCurrency(e.target.value)}
                className="bg-transparent text-sm font-semibold focus:outline-none cursor-pointer"
              >
                {currencies.map(c => (
                  <option key={c} value={c} className="bg-light-card dark:bg-dark-card text-neutral-800 dark:text-neutral-200">
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Dark Mode Switch */}
            <button 
              onClick={toggleTheme}
              className="p-2.5 rounded-xl border border-light-border dark:border-dark-border hover:bg-neutral-200/40 dark:hover:bg-neutral-800/40 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} className="text-indigo-600" />}
            </button>

            {/* Notification Trigger */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2.5 rounded-xl border border-light-border dark:border-dark-border hover:bg-neutral-200/40 dark:hover:bg-neutral-800/40 transition-colors relative"
                aria-label="View notifications"
              >
                <Bell size={18} />
                {notifications.length > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-3 w-80 max-h-96 overflow-y-auto glass-effect-card rounded-2xl p-4 shadow-xl z-50 border border-light-border dark:border-dark-border"
                  >
                    <div className="flex items-center justify-between mb-3 border-b border-light-border dark:border-dark-border pb-2">
                      <span className="font-bold text-sm">System Alerts</span>
                      <button onClick={() => setShowNotifications(false)} className="text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300">
                        <X size={16} />
                      </button>
                    </div>
                    {notifications.length === 0 ? (
                      <div className="py-6 text-center text-xs text-neutral-500">
                        <Info className="w-8 h-8 mx-auto mb-2 text-neutral-400" />
                        No active warnings or alerts. All healthy!
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {notifications.map((notif, index) => (
                          <div 
                            key={index}
                            className="p-2.5 rounded-xl bg-rose-500/10 dark:bg-rose-500/20 border border-rose-500/20 text-xs flex gap-2 items-start text-rose-600 dark:text-rose-400"
                          >
                            <AlertCircle size={14} className="mt-0.5 shrink-0" />
                            <div className="flex-1">
                              <p>{notif}</p>
                            </div>
                            <button 
                              onClick={() => dismissNotification(index)}
                              className="text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 shrink-0"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Content Wrapper */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto z-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Floating Action Button (FAB) */}
      <motion.button 
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={onOpenQuickAdd}
        className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-gradient-to-tr from-brand-600 to-violet-600 text-white flex items-center justify-center shadow-lg shadow-brand-500/30 cursor-pointer hover:shadow-xl hover:shadow-brand-500/40"
        title="Quick Add Transaction"
      >
        <Plus size={28} />
      </motion.button>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black z-40 md:hidden"
            />
            <motion.aside 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="fixed inset-y-0 left-0 w-64 bg-light-bg dark:bg-dark-bg border-r border-light-border dark:border-dark-border z-50 p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-8 pb-4 border-b border-light-border dark:border-dark-border">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-500 to-violet-600 flex items-center justify-center text-white shadow-md">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <span className="font-bold text-lg text-gradient">Aura Finance</span>
                  </div>
                  <button onClick={() => setMobileMenuOpen(false)} className="p-1 rounded-lg hover:bg-neutral-200/50 dark:hover:bg-neutral-800/50">
                    <X size={20} />
                  </button>
                </div>

                <nav className="space-y-1">
                  {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setActiveTab(item.id);
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 ${
                          isActive 
                            ? 'text-white font-medium bg-gradient-to-r from-brand-600 to-violet-600 shadow-md' 
                            : 'text-neutral-500 dark:text-neutral-400 hover:bg-neutral-200/30 dark:hover:bg-neutral-800/30'
                        }`}
                      >
                        <Icon size={18} />
                        <span className="text-sm font-sans">{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="p-2.5 rounded-xl bg-neutral-200/30 dark:bg-neutral-800/30 border border-neutral-300/10 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-400 to-violet-500 flex items-center justify-center font-bold text-white text-xs">
                  JD
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold truncate">Jane Doe</p>
                  <p className="text-[10px] text-neutral-500 dark:text-neutral-400 truncate">jane.doe@aura.co</p>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
