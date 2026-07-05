import React from 'react';
import { useFinance } from '../context/FinanceContext';
import { convertCurrency } from '../services/currencyService';
import { User, Award, Mail, Building, ShieldCheck, Sparkles, PiggyBank } from 'lucide-react';
import { motion } from 'framer-motion';

export const Profile: React.FC = () => {
  const { accounts, baseCurrency, exchangeRates, transactions } = useFinance();

  const rates = exchangeRates?.rates || {};
  const totalBalance = accounts.reduce((sum, acc) => {
    return sum + convertCurrency(acc.balance, acc.currency, baseCurrency, rates);
  }, 0);

  const formatAmount = (val: number) => {
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: baseCurrency
      }).format(val);
    } catch {
      return `${baseCurrency} ${val.toFixed(2)}`;
    }
  };

  return (
    <div className="space-y-6 pb-10 max-w-4xl">
      {/* Profile Welcome Info */}
      <div className="glass-effect-card rounded-3xl p-6 border border-light-border dark:border-dark-border shadow-sm flex flex-col md:flex-row gap-6 items-center">
        {/* Profile Avatar with nice gradient border */}
        <div className="relative shrink-0">
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-brand-500 to-violet-600 flex items-center justify-center font-bold text-white text-3xl shadow-lg">
            JD
          </div>
          <span className="absolute bottom-0 right-0 p-1.5 bg-emerald-500 text-white rounded-full border-4 border-light-card dark:border-dark-card" title="Verified Member">
            <ShieldCheck size={16} />
          </span>
        </div>

        {/* User Details */}
        <div className="flex-1 text-center md:text-left space-y-2">
          <div className="flex flex-col md:flex-row md:items-center gap-2">
            <h2 className="text-xl font-bold font-sans">Jane Doe</h2>
            <span className="px-2.5 py-0.5 rounded-full bg-brand-500/10 text-brand-550 dark:text-brand-400 text-xs font-semibold self-center">
              Aura Premium Tier
            </span>
          </div>

          <p className="text-xs text-neutral-500 dark:text-neutral-400 font-medium">
            Senior Frontend Engineer & FinTech Advisor
          </p>

          <div className="flex flex-wrap justify-center md:justify-start gap-4 pt-1.5 text-xs text-neutral-500 dark:text-neutral-400 font-semibold">
            <span className="flex items-center gap-1.5">
              <Mail size={14} className="text-neutral-400" />
              jane.doe@aura.co
            </span>
            <span className="flex items-center gap-1.5">
              <Building size={14} className="text-neutral-400" />
              Aura Corp, San Francisco
            </span>
          </div>
        </div>
      </div>

      {/* Profile Analytics Summary Card */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="glass-effect-card rounded-2xl p-6 border border-light-border dark:border-dark-border shadow-sm space-y-4">
          <h3 className="font-bold text-sm font-sans flex items-center gap-2">
            <Award size={18} className="text-amber-500" />
            Milestone Stats
          </h3>

          <div className="space-y-3.5 text-xs font-semibold">
            <div className="flex justify-between pb-2.5 border-b border-neutral-300/10">
              <span className="text-neutral-500">Total Active Capital:</span>
              <span className="font-bold">{formatAmount(totalBalance)}</span>
            </div>
            <div className="flex justify-between pb-2.5 border-b border-neutral-300/10">
              <span className="text-neutral-500">Linked Accounts:</span>
              <span>{accounts.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Total Transactions Logged:</span>
              <span>{transactions.length}</span>
            </div>
          </div>
        </div>

        {/* Security / Verification Tier */}
        <div className="glass-effect-card rounded-2xl p-6 border border-light-border dark:border-dark-border shadow-sm flex flex-col justify-between">
          <div className="space-y-1.5">
            <h3 className="font-bold text-sm font-sans flex items-center gap-2">
              <Sparkles size={18} className="text-violet-500 animate-pulse" />
              Aura Security Status
            </h3>
            <p className="text-xs text-neutral-500 leading-relaxed">
              Your ledger logging is securely processed and synced client-side using localized data persistence. Standard AES-256 local database formatting is loaded on launch.
            </p>
          </div>

          <div className="flex items-center gap-2 mt-4 text-[10px] font-bold text-emerald-500 bg-emerald-500/10 dark:bg-emerald-500/20 px-3 py-1.5 rounded-xl self-start">
            <ShieldCheck size={14} />
            DATABASE ENCRYPTED & SECURED
          </div>
        </div>
      </div>
    </div>
  );
};
