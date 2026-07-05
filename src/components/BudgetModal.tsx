import React, { useState, useEffect } from 'react';
import type { Budget } from '../types';
import { useFinance } from '../context/FinanceContext';
import { X, PieChart, DollarSign } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface BudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  budgetToEdit?: Budget | null;
}

const CATEGORIES = ['Food', 'Shopping', 'Bills', 'Travel', 'Healthcare', 'Education', 'Entertainment', 'Investment', 'Subscriptions', 'Other'];
const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CAD', 'AUD'];

export const BudgetModal: React.FC<BudgetModalProps> = ({
  isOpen,
  onClose,
  budgetToEdit = null
}) => {
  const { addBudget, editBudget } = useFinance();
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [limit, setLimit] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [period, setPeriod] = useState<'monthly' | 'yearly'>('monthly');

  useEffect(() => {
    if (budgetToEdit) {
      setCategory(budgetToEdit.category);
      setLimit(budgetToEdit.limit.toString());
      setCurrency(budgetToEdit.currency);
      setPeriod(budgetToEdit.period);
    } else {
      setCategory(CATEGORIES[0]);
      setLimit('');
      setCurrency('USD');
      setPeriod('monthly');
    }
  }, [budgetToEdit, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!limit || isNaN(parseFloat(limit))) return;

    const budgetData = {
      category,
      limit: parseFloat(limit),
      currency,
      period
    };

    if (budgetToEdit) {
      editBudget({
        ...budgetData,
        id: budgetToEdit.id
      });
    } else {
      addBudget(budgetData);
    }
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-neutral-950"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="w-full max-w-md glass-effect-card rounded-3xl p-6 shadow-2xl border border-light-border dark:border-dark-border z-10"
          >
            <div className="flex items-center justify-between border-b border-neutral-200/10 pb-4 mb-4">
              <h3 className="text-lg font-bold font-sans">
                {budgetToEdit ? 'Edit Budget' : 'Create Budget'}
              </h3>
              <button 
                onClick={onClose}
                className="p-1.5 rounded-xl hover:bg-neutral-200/50 dark:hover:bg-neutral-800/50 text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 mb-1.5 block uppercase tracking-wider">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-neutral-200/30 dark:bg-neutral-800/30 border border-light-border dark:border-dark-border rounded-2xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-200 cursor-pointer"
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat} className="bg-light-card dark:bg-dark-card text-neutral-800 dark:text-neutral-200">
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2">
                  <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 mb-1.5 block uppercase tracking-wider">Spending Limit</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400">
                      <DollarSign size={18} />
                    </span>
                    <input
                      type="number"
                      required
                      value={limit}
                      onChange={(e) => setLimit(e.target.value)}
                      placeholder="e.g. 500"
                      className="w-full bg-neutral-200/30 dark:bg-neutral-800/30 border border-light-border dark:border-dark-border rounded-2xl py-3 pl-11 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 mb-1.5 block uppercase tracking-wider">Currency</label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full bg-neutral-200/30 dark:bg-neutral-800/30 border border-light-border dark:border-dark-border rounded-2xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-200 cursor-pointer"
                  >
                    {CURRENCIES.map(curr => (
                      <option key={curr} value={curr} className="bg-light-card dark:bg-dark-card text-neutral-800 dark:text-neutral-200">
                        {curr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 mb-1.5 block uppercase tracking-wider">Period</label>
                <div className="flex bg-neutral-200/40 dark:bg-neutral-800/40 p-1.5 rounded-2xl border border-light-border dark:border-dark-border">
                  <button
                    type="button"
                    onClick={() => setPeriod('monthly')}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
                      period === 'monthly'
                        ? 'bg-brand-500 text-white shadow-md'
                        : 'text-neutral-500 dark:text-neutral-400'
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    type="button"
                    onClick={() => setPeriod('yearly')}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
                      period === 'yearly'
                        ? 'bg-brand-500 text-white shadow-md'
                        : 'text-neutral-500 dark:text-neutral-400'
                    }`}
                  >
                    Yearly
                  </button>
                </div>
              </div>

              <div className="flex gap-4 border-t border-neutral-300/10 pt-4 mt-6">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 text-sm font-semibold border border-light-border dark:border-dark-border rounded-2xl hover:bg-neutral-200/40 dark:hover:bg-neutral-800/40 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 text-sm font-semibold text-white bg-gradient-to-tr from-brand-600 to-violet-600 rounded-2xl shadow-lg hover:shadow-brand-600/25 transition-all duration-200 cursor-pointer"
                >
                  {budgetToEdit ? 'Save Changes' : 'Create Budget'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
