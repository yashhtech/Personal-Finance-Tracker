import React, { useState, useEffect } from 'react';
import type { Transaction, TransactionType, RecurringInterval } from '../types';
import { useFinance } from '../context/FinanceContext';
import { X, Calendar, DollarSign, FileText, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  transactionToEdit?: Transaction | null;
}

const CATEGORIES = {
  expense: ['Food', 'Shopping', 'Bills', 'Travel', 'Healthcare', 'Education', 'Entertainment', 'Investment', 'Subscriptions', 'Other'],
  income: ['Salary', 'Freelance', 'Investment', 'Gifts', 'Other']
};

const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CAD', 'AUD'];

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  transactionToEdit = null
}) => {
  const { accounts, addTransaction, editTransaction } = useFinance();
  
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [category, setCategory] = useState('');
  const [accountId, setAccountId] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurringInterval, setRecurringInterval] = useState<RecurringInterval>('monthly');

  // Load transaction values if editing
  useEffect(() => {
    if (transactionToEdit) {
      setDescription(transactionToEdit.description);
      setAmount(transactionToEdit.amount.toString());
      setType(transactionToEdit.type);
      setCategory(transactionToEdit.category);
      setAccountId(transactionToEdit.accountId);
      setCurrency(transactionToEdit.currency);
      setDate(transactionToEdit.date);
      setNotes(transactionToEdit.notes || '');
      setIsRecurring(transactionToEdit.isRecurring);
      setRecurringInterval(transactionToEdit.recurringInterval || 'monthly');
    } else {
      // Set defaults for new transaction
      setDescription('');
      setAmount('');
      setType('expense');
      setCategory(CATEGORIES.expense[0]);
      setAccountId(accounts[0]?.id || '');
      setCurrency(accounts[0]?.currency || 'USD');
      setDate(new Date().toISOString().split('T')[0]);
      setNotes('');
      setIsRecurring(false);
      setRecurringInterval('monthly');
    }
  }, [transactionToEdit, isOpen, accounts]);

  // Adjust categories on type change
  useEffect(() => {
    if (!transactionToEdit) {
      setCategory(CATEGORIES[type][0]);
    }
  }, [type, transactionToEdit]);

  // Update currency default when account changes
  const handleAccountChange = (accId: string) => {
    setAccountId(accId);
    const selectedAcc = accounts.find(a => a.id === accId);
    if (selectedAcc) {
      setCurrency(selectedAcc.currency);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount || !accountId || !category) return;

    const transactionData = {
      description,
      amount: parseFloat(amount),
      type,
      category,
      accountId,
      currency,
      date,
      notes,
      isRecurring,
      recurringInterval: isRecurring ? recurringInterval : undefined
    };

    if (transactionToEdit) {
      editTransaction({
        ...transactionData,
        id: transactionToEdit.id
      });
    } else {
      addTransaction(transactionData);
    }
    
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-neutral-950"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="w-full max-w-lg glass-effect-card rounded-3xl p-6 shadow-2xl border border-light-border dark:border-dark-border z-10 overflow-hidden relative"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-neutral-200/10 pb-4 mb-4">
              <h3 className="text-lg font-bold font-sans">
                {transactionToEdit ? 'Edit Transaction' : 'Add Transaction'}
              </h3>
              <button 
                onClick={onClose}
                className="p-1.5 rounded-xl hover:bg-neutral-200/50 dark:hover:bg-neutral-800/50 text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300"
              >
                <X size={18} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Type Switcher */}
              <div className="flex bg-neutral-200/40 dark:bg-neutral-800/40 p-1.5 rounded-2xl border border-light-border dark:border-dark-border">
                <button
                  type="button"
                  onClick={() => setType('expense')}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
                    type === 'expense'
                      ? 'bg-rose-500 text-white shadow-md shadow-rose-500/15'
                      : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200'
                  }`}
                >
                  Expense
                </button>
                <button
                  type="button"
                  onClick={() => setType('income')}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
                    type === 'income'
                      ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/15'
                      : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200'
                  }`}
                >
                  Income
                </button>
              </div>

              {/* Description Input */}
              <div>
                <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 mb-1.5 block uppercase tracking-wider">Description</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400">
                    <FileText size={18} />
                  </span>
                  <input
                    type="text"
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="e.g. Whole Foods Groceries"
                    className="w-full bg-neutral-200/30 dark:bg-neutral-800/30 border border-light-border dark:border-dark-border rounded-2xl py-3 pl-11 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-200"
                  />
                </div>
              </div>

              {/* Amount & Currency Fields */}
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2">
                  <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 mb-1.5 block uppercase tracking-wider">Amount</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400">
                      <DollarSign size={18} />
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.00"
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

              {/* Account & Category Fields */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 mb-1.5 block uppercase tracking-wider">Account</label>
                  <select
                    required
                    value={accountId}
                    onChange={(e) => handleAccountChange(e.target.value)}
                    className="w-full bg-neutral-200/30 dark:bg-neutral-800/30 border border-light-border dark:border-dark-border rounded-2xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-200 cursor-pointer"
                  >
                    {accounts.map(acc => (
                      <option key={acc.id} value={acc.id} className="bg-light-card dark:bg-dark-card text-neutral-800 dark:text-neutral-200">
                        {acc.name} ({acc.currency})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 mb-1.5 block uppercase tracking-wider">Category</label>
                  <select
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-neutral-200/30 dark:bg-neutral-800/30 border border-light-border dark:border-dark-border rounded-2xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-200 cursor-pointer"
                  >
                    {CATEGORIES[type].map(cat => (
                      <option key={cat} value={cat} className="bg-light-card dark:bg-dark-card text-neutral-800 dark:text-neutral-200">
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Date Field */}
              <div>
                <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 mb-1.5 block uppercase tracking-wider">Date</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400">
                    <Calendar size={18} />
                  </span>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-neutral-200/30 dark:bg-neutral-800/30 border border-light-border dark:border-dark-border rounded-2xl py-3 pl-11 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-200 cursor-pointer"
                  />
                </div>
              </div>

              {/* Notes TextArea */}
              <div>
                <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 mb-1.5 block uppercase tracking-wider">Notes</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Additional transaction details..."
                  rows={2}
                  className="w-full bg-neutral-200/30 dark:bg-neutral-800/30 border border-light-border dark:border-dark-border rounded-2xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-200 resize-none"
                />
              </div>

              {/* Recurring Transaction Toggle */}
              <div className="border-t border-neutral-300/10 pt-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <RefreshCw size={16} className="text-neutral-400" />
                    <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">Recurring Transaction</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={isRecurring}
                    onChange={(e) => setIsRecurring(e.target.checked)}
                    className="w-4 h-4 text-brand-600 border-light-border dark:border-dark-border rounded focus:ring-brand-500 cursor-pointer"
                  />
                </div>

                {isRecurring && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-3 grid grid-cols-2 gap-4"
                  >
                    <div className="col-span-2">
                      <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 mb-1.5 block uppercase tracking-wider">Interval</label>
                      <select
                        value={recurringInterval}
                        onChange={(e) => setRecurringInterval(e.target.value as RecurringInterval)}
                        className="w-full bg-neutral-200/30 dark:bg-neutral-800/30 border border-light-border dark:border-dark-border rounded-2xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-200"
                      >
                        <option value="daily" className="bg-light-card dark:bg-dark-card text-neutral-800 dark:text-neutral-200">Daily</option>
                        <option value="weekly" className="bg-light-card dark:bg-dark-card text-neutral-800 dark:text-neutral-200">Weekly</option>
                        <option value="monthly" className="bg-light-card dark:bg-dark-card text-neutral-800 dark:text-neutral-200">Monthly</option>
                        <option value="yearly" className="bg-light-card dark:bg-dark-card text-neutral-800 dark:text-neutral-200">Yearly</option>
                      </select>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Submit Buttons */}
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
                  className="flex-1 py-3 text-sm font-semibold text-white bg-gradient-to-tr from-brand-600 to-violet-600 rounded-2xl shadow-lg shadow-brand-600/15 hover:shadow-brand-600/25 transition-all duration-200 cursor-pointer"
                >
                  {transactionToEdit ? 'Save Changes' : 'Add Transaction'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
