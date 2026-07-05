import React, { useState, useMemo } from 'react';
import { useFinance } from '../context/FinanceContext';
import { convertCurrency } from '../services/currencyService';
import { 
  Search, 
  ArrowUpRight, 
  ArrowDownRight, 
  Trash2, 
  Edit3, 
  SlidersHorizontal, 
  Plus, 
  Calendar, 
  Tag, 
  Wallet,
  X,
  ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface TransactionsProps {
  onOpenAddTransaction: () => void;
  onEditTransaction: (tx: any) => void;
}

const CATEGORIES = ['Food', 'Shopping', 'Bills', 'Salary', 'Investment', 'Travel', 'Healthcare', 'Education', 'Entertainment', 'Subscriptions', 'Other'];

export const Transactions: React.FC<TransactionsProps> = ({ 
  onOpenAddTransaction, 
  onEditTransaction 
}) => {
  const { transactions, accounts, baseCurrency, exchangeRates, deleteTransaction } = useFinance();
  
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [accountFilter, setAccountFilter] = useState('all');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Multi-currency rates
  const rates = exchangeRates?.rates || {};

  // Clean filters button trigger
  const handleResetFilters = () => {
    setSearch('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setAccountFilter('all');
    setSortBy('date');
    setSortOrder('desc');
  };

  // Filtered & Sorted Transactions
  const processedTransactions = useMemo(() => {
    let result = [...transactions];

    // Search filter
    if (search.trim() !== '') {
      const q = search.toLowerCase();
      result = result.filter(tx => 
        tx.description.toLowerCase().includes(q) || 
        (tx.notes && tx.notes.toLowerCase().includes(q))
      );
    }

    // Type filter
    if (typeFilter !== 'all') {
      result = result.filter(tx => tx.type === typeFilter);
    }

    // Category filter
    if (categoryFilter !== 'all') {
      result = result.filter(tx => tx.category === categoryFilter);
    }

    // Account filter
    if (accountFilter !== 'all') {
      result = result.filter(tx => tx.accountId === accountFilter);
    }

    // Sorting
    result.sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'date') {
        comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
      } else if (sortBy === 'amount') {
        // Convert to base currency to sort fairly
        const amtA = convertCurrency(a.amount, a.currency, baseCurrency, rates);
        const amtB = convertCurrency(b.amount, b.currency, baseCurrency, rates);
        comparison = amtA - amtB;
      }

      return sortOrder === 'desc' ? -comparison : comparison;
    });

    return result;
  }, [transactions, search, typeFilter, categoryFilter, accountFilter, sortBy, sortOrder, baseCurrency, rates]);

  // Format currency output safely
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
          <h2 className="text-2xl font-bold font-sans">Ledger</h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">Manage, filter, and audit your transactions list</p>
        </div>

        <button 
          onClick={onOpenAddTransaction}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-tr from-brand-600 to-violet-600 text-white text-sm font-semibold shadow-md shadow-brand-600/10 hover:shadow-brand-600/25 transition-all flex items-center gap-2 cursor-pointer"
        >
          <Plus size={16} />
          New Transaction
        </button>
      </div>

      {/* Filter / Search Bar Row */}
      <div className="glass-effect-card rounded-2xl p-4 border border-light-border dark:border-dark-border space-y-4 shadow-sm">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500 dark:text-neutral-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search by description or memo..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-neutral-200/30 dark:bg-neutral-800/30 border border-light-border dark:border-dark-border rounded-xl py-2.5 pl-11 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-200"
            />
          </div>

          {/* Quick Filters */}
          <div className="flex gap-2">
            <button
              onClick={() => setTypeFilter(typeFilter === 'all' ? 'expense' : typeFilter === 'expense' ? 'income' : 'all')}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold border border-light-border dark:border-dark-border transition-colors capitalize ${
                typeFilter !== 'all' 
                  ? 'bg-brand-500 text-white border-transparent' 
                  : 'hover:bg-neutral-200/40 dark:hover:bg-neutral-800/40'
              }`}
            >
              Type: {typeFilter}
            </button>

            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold border border-light-border dark:border-dark-border flex items-center gap-2 transition-colors ${
                showAdvanced 
                  ? 'bg-neutral-200 dark:bg-neutral-800' 
                  : 'hover:bg-neutral-200/40 dark:hover:bg-neutral-800/40'
              }`}
            >
              <SlidersHorizontal size={14} />
              Filters
            </button>
            
            {(search || typeFilter !== 'all' || categoryFilter !== 'all' || accountFilter !== 'all') && (
              <button
                onClick={handleResetFilters}
                className="p-2.5 rounded-xl hover:bg-rose-500/10 hover:text-rose-500 border border-transparent text-neutral-500"
                title="Reset Filters"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Collapsible Advanced Filters */}
        <AnimatePresence>
          {showAdvanced && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-neutral-300/10 overflow-hidden"
            >
              {/* Category Filter */}
              <div>
                <label className="text-[10px] font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-widest block mb-1">Category</label>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full bg-neutral-200/30 dark:bg-neutral-800/30 border border-light-border dark:border-dark-border rounded-xl py-2 px-3 text-xs focus:outline-none cursor-pointer"
                >
                  <option value="all">All Categories</option>
                  {CATEGORIES.map(c => (
                    <option key={c} value={c} className="bg-light-card dark:bg-dark-card text-neutral-800 dark:text-neutral-200">{c}</option>
                  ))}
                </select>
              </div>

              {/* Account Filter */}
              <div>
                <label className="text-[10px] font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-widest block mb-1">Account</label>
                <select
                  value={accountFilter}
                  onChange={(e) => setAccountFilter(e.target.value)}
                  className="w-full bg-neutral-200/30 dark:bg-neutral-800/30 border border-light-border dark:border-dark-border rounded-xl py-2 px-3 text-xs focus:outline-none cursor-pointer"
                >
                  <option value="all">All Accounts</option>
                  {accounts.map(acc => (
                    <option key={acc.id} value={acc.id} className="bg-light-card dark:bg-dark-card text-neutral-800 dark:text-neutral-200">{acc.name}</option>
                  ))}
                </select>
              </div>

              {/* Sorting Configuration */}
              <div className="flex gap-2 items-end">
                <div className="flex-1">
                  <label className="text-[10px] font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-widest block mb-1">Sort By</label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'date' | 'amount')}
                    className="w-full bg-neutral-200/30 dark:bg-neutral-800/30 border border-light-border dark:border-dark-border rounded-xl py-2 px-3 text-xs focus:outline-none cursor-pointer"
                  >
                    <option value="date">Date</option>
                    <option value="amount">Amount</option>
                  </select>
                </div>
                
                <button
                  type="button"
                  onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                  className="py-2 px-3 rounded-xl border border-light-border dark:border-dark-border text-xs hover:bg-neutral-200/30 dark:hover:bg-neutral-800/30 shrink-0 font-medium"
                >
                  {sortOrder === 'desc' ? 'Desc' : 'Asc'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Ledger Log Content */}
      <div className="glass-effect-card rounded-2xl border border-light-border dark:border-dark-border overflow-hidden shadow-sm">
        {processedTransactions.length === 0 ? (
          <div className="py-20 text-center text-xs text-neutral-500">
            <Tag className="w-10 h-10 mx-auto mb-2 text-neutral-400 opacity-60" />
            No ledger transactions found matching the filter criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-neutral-300/10 text-neutral-500 dark:text-neutral-400 bg-neutral-200/10 dark:bg-neutral-800/10 uppercase tracking-wider font-semibold">
                  <th className="py-3.5 px-6 font-semibold">Date</th>
                  <th className="py-3.5 px-6 font-semibold">Details</th>
                  <th className="py-3.5 px-6 font-semibold">Account</th>
                  <th className="py-3.5 px-6 font-semibold">Category</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Amount</th>
                  <th className="py-3.5 px-6 font-semibold text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-300/10">
                {processedTransactions.map((tx) => {
                  const account = accounts.find(a => a.id === tx.accountId);
                  return (
                    <tr 
                      key={tx.id}
                      className="hover:bg-neutral-200/20 dark:hover:bg-neutral-800/20 transition-all group"
                    >
                      <td className="py-4 px-6 font-medium whitespace-nowrap text-neutral-500 dark:text-neutral-400">
                        {tx.date}
                      </td>
                      <td className="py-4 px-6">
                        <p className="font-semibold text-sm truncate max-w-xs">{tx.description}</p>
                        {tx.notes && <p className="text-[10px] text-neutral-400 mt-0.5 truncate max-w-xs font-normal italic">{tx.notes}</p>}
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap">
                        <span className="flex items-center gap-1.5 font-medium text-neutral-600 dark:text-neutral-300">
                          <Wallet size={12} className="text-neutral-400" />
                          {account?.name || 'Unknown Account'}
                        </span>
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap">
                        <span className="px-2 py-1 rounded-lg bg-neutral-200/40 dark:bg-neutral-800/40 text-[10px] font-semibold uppercase">
                          {tx.category}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right whitespace-nowrap font-bold text-sm">
                        <span className={tx.type === 'income' ? 'text-emerald-500' : 'text-neutral-800 dark:text-neutral-200'}>
                          {tx.type === 'income' ? '+' : '-'}{formatAmount(tx.amount, tx.currency)}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-2">
                          <button 
                            onClick={() => onEditTransaction(tx)}
                            className="p-1.5 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded-lg text-neutral-500 hover:text-brand-500 transition-colors"
                            title="Edit Transaction"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button 
                            onClick={() => deleteTransaction(tx.id)}
                            className="p-1.5 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded-lg text-neutral-500 hover:text-rose-500 transition-colors"
                            title="Delete Transaction"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
