import React from 'react';
import { useFinance } from '../context/FinanceContext';
import { useTheme } from '../hooks/useTheme';
import { Settings as SettingsIcon, Coins, Trash2, RefreshCw, Sun, Moon, Sparkles, Activity } from 'lucide-react';
import { motion } from 'framer-motion';

export const Settings: React.FC = () => {
  const { 
    baseCurrency, 
    changeBaseCurrency, 
    exchangeRates, 
    loadingRates 
  } = useFinance();

  const { theme, toggleTheme } = useTheme();

  const handleResetLocalStorage = () => {
    if (window.confirm("Caution: This will reset all your personal finance logs, transactions, and settings. Are you sure you want to proceed?")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  const currencies = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CAD', 'AUD'];

  return (
    <div className="space-y-6 pb-10 max-w-3xl">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold font-sans">Dashboard Settings</h2>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">Customize preferences, theme styling, and base currency calculations</p>
      </div>

      <div className="space-y-6">
        {/* Core Preferences Card */}
        <div className="glass-effect-card rounded-2xl p-6 border border-light-border dark:border-dark-border shadow-sm space-y-6">
          <h3 className="font-bold text-base font-sans flex items-center gap-2">
            <SettingsIcon size={18} className="text-brand-500" />
            General Preferences
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Base Currency Select */}
            <div>
              <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 block mb-1.5 uppercase tracking-wider">Base Currency</label>
              <select
                value={baseCurrency}
                onChange={(e) => changeBaseCurrency(e.target.value)}
                className="w-full bg-neutral-200/30 dark:bg-neutral-800/30 border border-light-border dark:border-dark-border rounded-xl py-2.5 px-4 text-sm focus:outline-none cursor-pointer"
              >
                {currencies.map(c => (
                  <option key={c} value={c} className="bg-light-card dark:bg-dark-card text-neutral-800 dark:text-neutral-200">{c}</option>
                ))}
              </select>
              <p className="text-[10px] text-neutral-500 dark:text-neutral-400 mt-1">
                Used as base for analytical summaries & aggregation.
              </p>
            </div>

            {/* Dark Mode Theme Selection */}
            <div>
              <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 block mb-1.5 uppercase tracking-wider">Visual Interface Theme</label>
              <button
                type="button"
                onClick={toggleTheme}
                className="w-full flex items-center justify-between bg-neutral-200/30 dark:bg-neutral-800/30 border border-light-border dark:border-dark-border rounded-xl py-2.5 px-4 text-sm hover:bg-neutral-200/50 dark:hover:bg-neutral-800/50 transition-colors"
              >
                <span className="flex items-center gap-2">
                  {theme === 'dark' ? <Moon size={16} className="text-indigo-400" /> : <Sun size={16} className="text-amber-500" />}
                  <span className="capitalize">{theme} Theme</span>
                </span>
                <span className="text-xs text-neutral-500">Toggle mode</span>
              </button>
            </div>
          </div>
        </div>

        {/* Currency Rates Status */}
        <div className="glass-effect-card rounded-2xl p-6 border border-light-border dark:border-dark-border shadow-sm space-y-4">
          <h3 className="font-bold text-base font-sans flex items-center gap-2">
            <Coins size={18} className="text-brand-500" />
            Exchange Rate Provider
          </h3>
          
          <div className="p-4 rounded-xl bg-neutral-200/20 dark:bg-neutral-800/20 border border-neutral-300/10 text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-neutral-500">Status:</span>
              <span className="font-semibold text-emerald-500 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                Connected
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">API Endpoint:</span>
              <span className="font-mono text-[10px] text-neutral-400">open.er-api.com/v6/latest</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Last Sync:</span>
              <span className="font-semibold truncate max-w-[200px]">
                {loadingRates ? 'Refreshing...' : exchangeRates?.lastUpdated || 'Never'}
              </span>
            </div>
          </div>
        </div>

        {/* Danger zone / Reset Card */}
        <div className="glass-effect-card rounded-2xl p-6 border border-rose-500/10 dark:border-rose-500/20 shadow-sm space-y-4">
          <h3 className="font-bold text-base font-sans text-rose-600 dark:text-rose-400 flex items-center gap-2">
            <Trash2 size={18} />
            Danger Zone
          </h3>
          
          <p className="text-xs text-neutral-500">
            Resetting clears the client local storage, reverting accounts, budget configuration, goals, and statements to original values.
          </p>

          <button
            onClick={handleResetLocalStorage}
            className="px-4 py-2.5 bg-rose-600 text-white rounded-xl text-xs font-semibold hover:bg-rose-700 transition-colors shadow-md shadow-rose-600/15 hover:shadow-rose-600/25 flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw size={14} />
            Reset LocalStorage Logs
          </button>
        </div>
      </div>
    </div>
  );
};
