import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { convertCurrency } from '../services/currencyService';
import { PieChart, Plus, Trash2, Edit3, AlertTriangle, TrendingUp, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

interface BudgetsProps {
  onOpenAddBudget: () => void;
  onEditBudget: (b: any) => void;
}

export const Budgets: React.FC<BudgetsProps> = ({ 
  onOpenAddBudget, 
  onEditBudget 
}) => {
  const { budgets, transactions, baseCurrency, exchangeRates, deleteBudget } = useFinance();
  
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  // If exchange rates aren't loaded yet
  if (!exchangeRates) {
    return (
      <div className="h-40 flex items-center justify-center text-xs text-neutral-500">
        Syncing exchange rates...
      </div>
    );
  }

  const rates = exchangeRates.rates;

  // Calculate expense for each category in the current month in base currency
  const monthlyExpensesByCategory = transactions
    .filter(tx => {
      const d = new Date(tx.date);
      return tx.type === 'expense' && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    })
    .reduce((acc, tx) => {
      const amt = convertCurrency(tx.amount, tx.currency, baseCurrency, rates);
      acc[tx.category] = (acc[tx.category] || 0) + amt;
      return acc;
    }, {} as Record<string, number>);

  const formatAmount = (val: number, curr: string) => {
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: curr
      }).format(val);
    } catch {
      return `${curr} ${val.toFixed(2)}`;
    }
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold font-sans">Budget Allocations</h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">Control, allocate, and monitor spending category-wise</p>
        </div>

        <button 
          onClick={onOpenAddBudget}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-tr from-brand-600 to-violet-600 text-white text-sm font-semibold shadow-md shadow-brand-600/10 hover:shadow-brand-600/25 transition-all flex items-center gap-2 cursor-pointer"
        >
          <Plus size={16} />
          Create Budget
        </button>
      </div>

      {/* Budgets Grid */}
      {budgets.length === 0 ? (
        <div className="glass-effect-card rounded-2xl py-16 text-center text-xs text-neutral-500 border border-light-border dark:border-dark-border">
          <PieChart className="w-10 h-10 mx-auto mb-2 text-neutral-400 opacity-60 animate-pulse" />
          No budgets configured yet. Create one to stay on top of your bills!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {budgets.map((b) => {
            // Get spent amount in base currency, then convert to budget's currency
            const spentInBase = monthlyExpensesByCategory[b.category] || 0;
            const spentInBudgetCurrency = convertCurrency(spentInBase, baseCurrency, b.currency, rates);
            
            const usagePercentage = Math.min(100, (spentInBudgetCurrency / b.limit) * 100);
            const isExceeded = spentInBudgetCurrency > b.limit;
            const isNearLimit = spentInBudgetCurrency > b.limit * 0.8 && spentInBudgetCurrency <= b.limit;

            // Define bar coloring matching states
            let barColor = 'bg-gradient-to-r from-emerald-400 to-teal-500';
            if (isExceeded) {
              barColor = 'bg-gradient-to-r from-rose-500 to-pink-500 animate-pulse';
            } else if (isNearLimit) {
              barColor = 'bg-gradient-to-r from-amber-400 to-orange-500';
            }

            return (
              <motion.div
                key={b.id}
                whileHover={{ y: -2 }}
                className="glass-effect-card rounded-2xl p-6 border border-light-border dark:border-dark-border shadow-sm flex flex-col justify-between"
              >
                <div>
                  {/* Budget Item Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <span className="text-[10px] font-bold text-neutral-500 dark:text-neutral-400 uppercase tracking-widest bg-neutral-200/50 dark:bg-neutral-800/50 px-2 py-0.5 rounded-md">
                        {b.category}
                      </span>
                      <h3 className="font-extrabold text-lg mt-1 tracking-tight">
                        {formatAmount(b.limit, b.currency)}
                        <span className="text-xs font-normal text-neutral-500 dark:text-neutral-400 ml-1">/ month</span>
                      </h3>
                    </div>

                    <div className="flex gap-2">
                      <button 
                        onClick={() => onEditBudget(b)}
                        className="p-2 bg-neutral-200/40 dark:bg-neutral-800/40 rounded-xl text-neutral-500 hover:text-brand-500 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
                        title="Edit Budget"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button 
                        onClick={() => deleteBudget(b.id)}
                        className="p-2 bg-neutral-200/40 dark:bg-neutral-800/40 rounded-xl text-neutral-500 hover:text-rose-500 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
                        title="Delete Budget"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Progress Indicator */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-neutral-500 dark:text-neutral-400">Spent this month:</span>
                      <span className={isExceeded ? 'text-rose-500 font-bold' : isNearLimit ? 'text-amber-500 font-bold' : 'text-neutral-700 dark:text-neutral-200'}>
                        {formatAmount(spentInBudgetCurrency, b.currency)} ({usagePercentage.toFixed(1)}%)
                      </span>
                    </div>

                    {/* Progress Bar Container */}
                    <div className="w-full h-3 bg-neutral-200/40 dark:bg-neutral-800/40 rounded-full overflow-hidden border border-neutral-300/10">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${usagePercentage}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                        className={`h-full rounded-full ${barColor}`}
                      />
                    </div>
                  </div>
                </div>

                {/* Exceeded/Warning Alert Elements */}
                {(isExceeded || isNearLimit) && (
                  <div className={`mt-4 p-3 rounded-xl text-xs flex gap-2 items-center ${isExceeded ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400' : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'}`}>
                    <AlertTriangle size={14} className="shrink-0" />
                    <span>
                      {isExceeded 
                        ? `Caution: Spending is exceeded by ${formatAmount(spentInBudgetCurrency - b.limit, b.currency)}!`
                        : `Attention: Spent ${usagePercentage.toFixed(0)}% of your monthly limit.`
                      }
                    </span>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};
