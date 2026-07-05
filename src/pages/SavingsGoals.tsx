import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { PiggyBank, Plus, Trash2, Edit3, Target, Calendar, Sparkles, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface SavingsGoalsProps {
  onOpenAddGoal: () => void;
  onEditGoal: (g: any) => void;
}

export const SavingsGoals: React.FC<SavingsGoalsProps> = ({ 
  onOpenAddGoal, 
  onEditGoal 
}) => {
  const { savingsGoals, updateSavingsGoalProgress, deleteSavingsGoal } = useFinance();
  const [depositGoalId, setDepositGoalId] = useState<string | null>(null);
  const [depositAmount, setDepositAmount] = useState('');

  const handleDepositSubmit = (e: React.FormEvent, goalId: string) => {
    e.preventDefault();
    const amt = parseFloat(depositAmount);
    if (isNaN(amt) || amt <= 0) return;

    updateSavingsGoalProgress(goalId, amt);
    setDepositGoalId(null);
    setDepositAmount('');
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
          <h2 className="text-2xl font-bold font-sans">Savings Allocations</h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">Fund milestones and track financial goals</p>
        </div>

        <button 
          onClick={onOpenAddGoal}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-tr from-brand-600 to-violet-600 text-white text-sm font-semibold shadow-md shadow-brand-600/10 hover:shadow-brand-600/25 transition-all flex items-center gap-2 cursor-pointer"
        >
          <Plus size={16} />
          Create Goal
        </button>
      </div>

      {/* Goals Grid */}
      {savingsGoals.length === 0 ? (
        <div className="glass-effect-card rounded-2xl py-16 text-center text-xs text-neutral-500 border border-light-border dark:border-dark-border">
          <PiggyBank className="w-10 h-10 mx-auto mb-2 text-neutral-400 opacity-60 animate-pulse" />
          No active savings goals found. Create one to lock down your capital!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {savingsGoals.map((g) => {
            const percentage = Math.min(100, (g.currentAmount / g.targetAmount) * 100);
            const remaining = Math.max(0, g.targetAmount - g.currentAmount);
            const isCompleted = g.completed || percentage >= 100;

            return (
              <motion.div
                key={g.id}
                whileHover={{ y: -2 }}
                className="glass-effect-card rounded-2xl p-6 border border-light-border dark:border-dark-border shadow-sm flex flex-col justify-between"
              >
                <div>
                  {/* Goal Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold tracking-tight">{g.name}</span>
                        {isCompleted && (
                          <span className="p-0.5 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center" title="Goal Met!">
                            <CheckCircle2 size={14} />
                          </span>
                        )}
                      </div>
                      <h3 className="font-extrabold text-lg mt-1 tracking-tight">
                        {formatAmount(g.currentAmount, g.currency)}
                        <span className="text-xs font-normal text-neutral-500 dark:text-neutral-400 ml-1">
                          of {formatAmount(g.targetAmount, g.currency)}
                        </span>
                      </h3>
                    </div>

                    <div className="flex gap-2">
                      <button 
                        onClick={() => onEditGoal(g)}
                        className="p-2 bg-neutral-200/40 dark:bg-neutral-800/40 rounded-xl text-neutral-500 hover:text-brand-500 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
                        title="Edit Goal"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button 
                        onClick={() => deleteSavingsGoal(g.id)}
                        className="p-2 bg-neutral-200/40 dark:bg-neutral-800/40 rounded-xl text-neutral-500 hover:text-rose-500 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
                        title="Delete Goal"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Target Date Details */}
                  {g.targetDate && (
                    <div className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400 mb-4">
                      <Calendar size={12} />
                      <span>Target Date: {g.targetDate}</span>
                    </div>
                  )}

                  {/* Progress bar */}
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-neutral-500 dark:text-neutral-400">
                        {isCompleted ? 'Goal Fully Met!' : `${formatAmount(remaining, g.currency)} remaining`}
                      </span>
                      <span>{percentage.toFixed(1)}%</span>
                    </div>

                    {/* Progress Slider */}
                    <div className="w-full h-3 bg-neutral-200/40 dark:bg-neutral-800/40 rounded-full overflow-hidden border border-neutral-300/10">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                        className={`h-full rounded-full ${
                          isCompleted 
                            ? 'bg-gradient-to-r from-emerald-400 to-teal-500' 
                            : 'bg-gradient-to-r from-brand-500 to-violet-600'
                        }`}
                      />
                    </div>
                  </div>
                </div>

                {/* Contribution deposits form / trigger */}
                <div className="border-t border-neutral-300/10 pt-4 mt-auto">
                  {depositGoalId === g.id ? (
                    <form onSubmit={(e) => handleDepositSubmit(e, g.id)} className="flex gap-2">
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={depositAmount}
                        onChange={(e) => setDepositAmount(e.target.value)}
                        placeholder={`Amount in ${g.currency}`}
                        className="flex-1 bg-neutral-200/30 dark:bg-neutral-800/30 border border-light-border dark:border-dark-border rounded-xl py-2 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl bg-gradient-to-tr from-brand-600 to-violet-600 text-white text-xs font-semibold hover:shadow-md cursor-pointer"
                      >
                        Deposit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDepositGoalId(null)}
                        className="px-3 py-2 rounded-xl border border-light-border dark:border-dark-border text-xs font-semibold hover:bg-neutral-200/30 dark:hover:bg-neutral-800/30"
                      >
                        Cancel
                      </button>
                    </form>
                  ) : (
                    !isCompleted && (
                      <button
                        onClick={() => setDepositGoalId(g.id)}
                        className="w-full py-2.5 rounded-xl border border-dashed border-light-border dark:border-dark-border hover:border-brand-500 dark:hover:border-brand-400 text-xs font-semibold text-neutral-500 hover:text-brand-500 dark:hover:text-brand-400 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Plus size={14} />
                        Fund This Goal
                      </button>
                    )
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};
