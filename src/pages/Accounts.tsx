import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import type { Account, AccountType } from '../types';
import { Wallet, CreditCard, Plus, Trash2, Edit3, X, Sparkles, Coins, DollarSign } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CAD', 'AUD'];

const ACCOUNT_COLORS = [
  { name: 'Classic Indigo', class: 'from-brand-600 to-indigo-700' },
  { name: 'Emerald Forest', class: 'from-emerald-500 to-teal-600' },
  { name: 'Midnight Charcoal', class: 'from-neutral-700 to-neutral-900' },
  { name: 'Violet Fuchsia', class: 'from-violet-500 to-fuchsia-600' },
  { name: 'Sunset Bronze', class: 'from-orange-500 to-amber-600' },
  { name: 'Ocean Cyan', class: 'from-cyan-500 to-blue-600' }
];

export const Accounts: React.FC = () => {
  const { accounts, addAccount, editAccount, deleteAccount } = useFinance();
  const [isOpen, setIsOpen] = useState(false);
  const [accountToEdit, setAccountToEdit] = useState<Account | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [type, setType] = useState<AccountType>('bank');
  const [balance, setBalance] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [color, setColor] = useState(ACCOUNT_COLORS[0].class);

  const handleOpenAdd = () => {
    setAccountToEdit(null);
    setName('');
    setType('bank');
    setBalance('');
    setCurrency('USD');
    setColor(ACCOUNT_COLORS[0].class);
    setIsOpen(true);
  };

  const handleOpenEdit = (acc: Account) => {
    setAccountToEdit(acc);
    setName(acc.name);
    setType(acc.type);
    setBalance(acc.balance.toString());
    setCurrency(acc.currency);
    setColor(acc.color);
    setIsOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !balance || isNaN(parseFloat(balance))) return;

    const accData = {
      name,
      type,
      balance: parseFloat(balance),
      currency,
      color
    };

    if (accountToEdit) {
      editAccount({
        ...accData,
        id: accountToEdit.id
      });
    } else {
      addAccount(accData);
    }
    setIsOpen(false);
  };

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
          <h2 className="text-2xl font-bold font-sans">Capital Accounts</h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">Manage bank accounts, wallets, credit lines, and cash registers</p>
        </div>

        <button 
          onClick={handleOpenAdd}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-tr from-brand-600 to-violet-600 text-white text-sm font-semibold shadow-md shadow-brand-600/10 hover:shadow-brand-600/25 transition-all flex items-center gap-2 cursor-pointer"
        >
          <Plus size={16} />
          Create Account
        </button>
      </div>

      {/* Accounts Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {accounts.map((acc) => (
          <motion.div
            key={acc.id}
            whileHover={{ y: -4 }}
            className={`rounded-3xl p-6 text-white bg-gradient-to-tr ${acc.color} shadow-lg shadow-black/10 relative overflow-hidden flex flex-col justify-between h-48 group cursor-pointer`}
          >
            {/* Decors */}
            <div className="absolute right-0 bottom-0 translate-x-10 translate-y-10 w-40 h-40 bg-white/5 rounded-full blur-2xl group-hover:scale-110 transition-transform duration-500 pointer-events-none" />

            <div className="flex justify-between items-start z-10">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest bg-white/10 px-2 py-0.5 rounded-md">
                  {acc.type}
                </span>
                <h3 className="font-extrabold text-xl mt-1 tracking-tight truncate max-w-[200px]">{acc.name}</h3>
              </div>
              <div className="p-3 rounded-2xl bg-white/10 text-white">
                {acc.type === 'credit' ? <CreditCard size={20} /> : <Wallet size={20} />}
              </div>
            </div>

            <div className="mt-auto z-10 flex justify-between items-end">
              <div>
                <span className="text-[10px] text-white/60 block uppercase tracking-wider">Available Balance</span>
                <span className="text-2xl font-bold font-sans tabular-nums">{formatAmount(acc.balance, acc.currency)}</span>
              </div>

              {/* Action utilities */}
              <div className="flex gap-1 bg-black/10 rounded-xl p-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenEdit(acc);
                  }}
                  className="p-1.5 hover:bg-white/10 rounded-lg text-white/80 hover:text-white"
                  title="Edit Account"
                >
                  <Edit3 size={14} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteAccount(acc.id);
                  }}
                  className="p-1.5 hover:bg-rose-500/20 rounded-lg text-white/80 hover:text-rose-300"
                  title="Delete Account"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Account Modal Container */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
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
                  {accountToEdit ? 'Edit Account' : 'New Capital Account'}
                </h3>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-xl hover:bg-neutral-200/50 dark:hover:bg-neutral-800/50 text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 mb-1.5 block uppercase tracking-wider">Account Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Checking / Credit Card"
                    className="w-full bg-neutral-200/30 dark:bg-neutral-800/30 border border-light-border dark:border-dark-border rounded-2xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 mb-1.5 block uppercase tracking-wider">Account Type</label>
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value as AccountType)}
                      className="w-full bg-neutral-200/30 dark:bg-neutral-800/30 border border-light-border dark:border-dark-border rounded-2xl py-3 px-4 text-sm focus:outline-none cursor-pointer"
                    >
                      <option value="bank" className="bg-light-card dark:bg-dark-card text-neutral-800 dark:text-neutral-200">Bank (Checking)</option>
                      <option value="credit" className="bg-light-card dark:bg-dark-card text-neutral-800 dark:text-neutral-200">Credit Card</option>
                      <option value="wallet" className="bg-light-card dark:bg-dark-card text-neutral-800 dark:text-neutral-200">Digital Wallet</option>
                      <option value="cash" className="bg-light-card dark:bg-dark-card text-neutral-800 dark:text-neutral-200">Physical Cash</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 mb-1.5 block uppercase tracking-wider">Currency</label>
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      className="w-full bg-neutral-200/30 dark:bg-neutral-800/30 border border-light-border dark:border-dark-border rounded-2xl py-3 px-4 text-sm focus:outline-none cursor-pointer"
                    >
                      {CURRENCIES.map(c => (
                        <option key={c} value={c} className="bg-light-card dark:bg-dark-card text-neutral-800 dark:text-neutral-200">{c}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 mb-1.5 block uppercase tracking-wider">Balance</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400">
                      <DollarSign size={18} />
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={balance}
                      onChange={(e) => setBalance(e.target.value)}
                      placeholder="0.00"
                      className="w-full bg-neutral-200/30 dark:bg-neutral-800/30 border border-light-border dark:border-dark-border rounded-2xl py-3 pl-11 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                    />
                  </div>
                </div>

                {/* Color selection */}
                <div>
                  <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 mb-1.5 block uppercase tracking-wider">Theme Color</label>
                  <div className="grid grid-cols-6 gap-2">
                    {ACCOUNT_COLORS.map(col => (
                      <button
                        key={col.class}
                        type="button"
                        onClick={() => setColor(col.class)}
                        className={`w-full h-8 rounded-lg bg-gradient-to-tr ${col.class} flex items-center justify-center border-2 transition-all ${
                          color === col.class ? 'border-neutral-800 dark:border-white scale-105' : 'border-transparent'
                        }`}
                        title={col.name}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex gap-4 border-t border-neutral-300/10 pt-4 mt-6">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="flex-1 py-3 text-sm font-semibold border border-light-border dark:border-dark-border rounded-2xl hover:bg-neutral-200/40 dark:hover:bg-neutral-800/40 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 text-sm font-semibold text-white bg-gradient-to-tr from-brand-600 to-violet-600 rounded-2xl shadow-lg hover:shadow-brand-600/25 transition-all duration-200 cursor-pointer"
                  >
                    {accountToEdit ? 'Save Changes' : 'Create Account'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
