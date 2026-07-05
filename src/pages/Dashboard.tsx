import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { MetricCard } from '../components/MetricCard';
import { IncomeExpenseChart, CategoryPieChart } from '../components/Charts';
import { convertCurrency } from '../services/currencyService';
import { 
  Wallet, 
  ArrowUpRight, 
  ArrowDownRight, 
  PiggyBank, 
  Activity, 
  Plus, 
  Sparkles, 
  TrendingUp, 
  Trash2, 
  Edit3,
  Calendar,
  AlertTriangle
} from 'lucide-react';
import { motion } from 'framer-motion';

interface DashboardProps {
  setActiveTab: (tab: string) => void;
  onOpenAddTransaction: () => void;
  onEditTransaction: (tx: any) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  setActiveTab, 
  onOpenAddTransaction, 
  onEditTransaction 
}) => {
  const { 
    transactions, 
    accounts, 
    savingsGoals, 
    baseCurrency, 
    exchangeRates, 
    insights,
    deleteTransaction
  } = useFinance();

  // If exchange rates aren't loaded yet, show loading skeleton
  if (!exchangeRates) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-neutral-200 dark:bg-neutral-800 rounded-lg animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-44 bg-neutral-200 dark:bg-neutral-800 rounded-3xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const rates = exchangeRates.rates;

  // 1. Calculate Core Financial Balances in Base Currency
  const totalBalance = accounts.reduce((sum, acc) => {
    return sum + convertCurrency(acc.balance, acc.currency, baseCurrency, rates);
  }, 0);

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const monthlyIncome = transactions
    .filter(tx => {
      const d = new Date(tx.date);
      return tx.type === 'income' && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    })
    .reduce((sum, tx) => sum + convertCurrency(tx.amount, tx.currency, baseCurrency, rates), 0);

  const monthlyExpense = transactions
    .filter(tx => {
      const d = new Date(tx.date);
      return tx.type === 'expense' && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    })
    .reduce((sum, tx) => sum + convertCurrency(tx.amount, tx.currency, baseCurrency, rates), 0);

  const totalSavings = savingsGoals.reduce((sum, goal) => {
    return sum + convertCurrency(goal.currentAmount, goal.currency, baseCurrency, rates);
  }, 0);

  const netCashFlow = monthlyIncome - monthlyExpense;

  // 2. Prepare Data for Income vs Expense Chart (Last 6 Months)
  const getLast6MonthsData = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const result = [];
    const today = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const mIdx = d.getMonth();
      const yr = d.getFullYear();
      
      const inc = transactions
        .filter(tx => {
          const tDate = new Date(tx.date);
          return tx.type === 'income' && tDate.getMonth() === mIdx && tDate.getFullYear() === yr;
        })
        .reduce((sum, tx) => sum + convertCurrency(tx.amount, tx.currency, baseCurrency, rates), 0);

      const exp = transactions
        .filter(tx => {
          const tDate = new Date(tx.date);
          return tx.type === 'expense' && tDate.getMonth() === mIdx && tDate.getFullYear() === yr;
        })
        .reduce((sum, tx) => sum + convertCurrency(tx.amount, tx.currency, baseCurrency, rates), 0);

      result.push({
        name: months[mIdx],
        income: parseFloat(inc.toFixed(2)),
        expense: parseFloat(exp.toFixed(2))
      });
    }
    return result;
  };

  const chartData = getLast6MonthsData();

  // 3. Prepare Spending by Category Data
  const getCategorySpendingData = () => {
    const categoryTotals: Record<string, number> = {};
    transactions
      .filter(tx => {
        const d = new Date(tx.date);
        return tx.type === 'expense' && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      })
      .forEach(tx => {
        const amt = convertCurrency(tx.amount, tx.currency, baseCurrency, rates);
        categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + amt;
      });

    return Object.entries(categoryTotals).map(([name, value]) => ({
      name,
      value: parseFloat(value.toFixed(2))
    }));
  };

  const categoryPieData = getCategorySpendingData();

  // 4. Format Recent Transactions (Max 5)
  const recentTransactions = transactions.slice(0, 5);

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
    <div className="space-y-8 pb-10">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight font-sans">
            Welcome back, <span className="text-gradient">Jane</span>
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Here's your financial status overview in <span className="font-semibold text-neutral-700 dark:text-neutral-300">{baseCurrency}</span>
          </p>
        </div>

        <div className="flex gap-3">
          <button 
            onClick={() => setActiveTab('reports')}
            className="px-4 py-2.5 rounded-xl border border-light-border dark:border-dark-border text-sm font-semibold hover:bg-neutral-200/40 dark:hover:bg-neutral-800/40 transition-all cursor-pointer"
          >
            View Statements
          </button>
          <button 
            onClick={onOpenAddTransaction}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-tr from-brand-600 to-violet-600 text-white text-sm font-semibold shadow-md shadow-brand-600/10 hover:shadow-brand-600/25 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Plus size={16} />
            Add Transaction
          </button>
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Net Wealth"
          value={totalBalance}
          currency={baseCurrency}
          subtext="Aggregated across accounts"
          icon={<Wallet size={20} />}
          gradientFrom="from-blue-500/10"
          gradientTo="to-indigo-500/10"
        />
        <MetricCard
          title="Monthly Income"
          value={monthlyIncome}
          currency={baseCurrency}
          trend={14.8}
          trendType="positive"
          subtext="This calendar month"
          icon={<ArrowUpRight size={20} className="text-emerald-500" />}
          gradientFrom="from-emerald-500/10"
          gradientTo="to-teal-500/10"
        />
        <MetricCard
          title="Monthly Expenses"
          value={monthlyExpense}
          currency={baseCurrency}
          trend={-5.2}
          trendType="positive" // lower expenses is good, but in context we keep positive style
          subtext="This calendar month"
          icon={<ArrowDownRight size={20} className="text-rose-500" />}
          gradientFrom="from-rose-500/10"
          gradientTo="to-pink-500/10"
        />
        <MetricCard
          title="Active Savings"
          value={totalSavings}
          currency={baseCurrency}
          trend={8.3}
          trendType="positive"
          subtext="Target goal savings"
          icon={<PiggyBank size={20} className="text-violet-500" />}
          gradientFrom="from-violet-500/10"
          gradientTo="to-fuchsia-500/10"
        />
      </div>

      {/* Main Charts & Analytics Block */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Income vs Expenses Chart */}
        <div className="lg:col-span-2 glass-effect-card rounded-3xl p-6 border border-light-border dark:border-dark-border">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-bold text-base font-sans">Cash Flow Trends</h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">Monthly comparison of income vs expenses</p>
            </div>
            <div className={`px-2.5 py-1 rounded-xl text-xs font-semibold ${netCashFlow >= 0 ? 'text-emerald-600 bg-emerald-500/10' : 'text-rose-600 bg-rose-500/10'}`}>
              Net Flow: {formatAmount(netCashFlow, baseCurrency)}
            </div>
          </div>
          <IncomeExpenseChart data={chartData} currency={baseCurrency} />
        </div>

        {/* Category Breakdown Pie Chart */}
        <div className="glass-effect-card rounded-3xl p-6 border border-light-border dark:border-dark-border flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-base font-sans">Spending by Category</h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">Current month expense distribution</p>
          </div>
          
          <CategoryPieChart data={categoryPieData} currency={baseCurrency} />

          <div className="space-y-2 mt-4 max-h-36 overflow-y-auto pr-1">
            {categoryPieData.slice(0, 4).map((item, idx) => (
              <div key={idx} className="flex justify-between items-center text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e'][idx % 4] }} />
                  <span className="text-neutral-500 dark:text-neutral-400 font-medium">{item.name}</span>
                </div>
                <span className="font-bold">{formatAmount(item.value, baseCurrency)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Financial Insights & Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Recent Transactions */}
        <div className="lg:col-span-2 glass-effect-card rounded-3xl p-6 border border-light-border dark:border-dark-border">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-bold text-base font-sans">Recent Activity</h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">Your last 5 ledger modifications</p>
            </div>
            <button 
              onClick={() => setActiveTab('transactions')}
              className="text-xs font-semibold text-brand-500 dark:text-brand-400 hover:underline"
            >
              See all transactions
            </button>
          </div>

          <div className="divide-y divide-neutral-300/10 space-y-1">
            {recentTransactions.map((tx) => {
              const account = accounts.find(a => a.id === tx.accountId);
              return (
                <div 
                  key={tx.id}
                  className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0 hover:bg-neutral-200/10 dark:hover:bg-neutral-800/10 px-2 rounded-xl transition-all duration-200 group"
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl shrink-0 ${
                      tx.type === 'income' 
                        ? 'bg-emerald-500/10 text-emerald-500' 
                        : 'bg-rose-500/10 text-rose-500'
                    }`}>
                      {tx.type === 'income' ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate group-hover:text-brand-500 dark:group-hover:text-brand-400 transition-colors">{tx.description}</p>
                      <div className="flex items-center gap-2 mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                        <span className="font-medium bg-neutral-200/40 dark:bg-neutral-800/40 px-2 py-0.5 rounded-md text-[10px] uppercase">{tx.category}</span>
                        <span>•</span>
                        <span className="truncate">{account?.name || 'Unknown Account'}</span>
                        <span>•</span>
                        <span>{tx.date}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className={`text-sm font-bold tabular-nums ${
                      tx.type === 'income' ? 'text-emerald-500' : 'text-neutral-800 dark:text-neutral-200'
                    }`}>
                      {tx.type === 'income' ? '+' : '-'}{formatAmount(tx.amount, tx.currency)}
                    </span>
                    
                    {/* Action buttons on hover */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2">
                      <button 
                        onClick={() => onEditTransaction(tx)}
                        className="p-1 hover:bg-neutral-200 dark:hover:bg-neutral-800 rounded-lg text-neutral-500 dark:text-neutral-400 hover:text-brand-500"
                        title="Edit"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button 
                        onClick={() => deleteTransaction(tx.id)}
                        className="p-1 hover:bg-neutral-200 dark:hover:bg-neutral-800 rounded-lg text-neutral-500 dark:text-neutral-400 hover:text-rose-500"
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Financial Insights */}
        <div className="glass-effect-card rounded-3xl p-6 border border-light-border dark:border-dark-border flex flex-col">
          <div className="mb-6">
            <h3 className="font-bold text-base font-sans flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              Smart Insights
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">AI powered advisory based on parameters</p>
          </div>

          <div className="space-y-4 flex-1">
            {insights.length === 0 ? (
              <div className="h-full flex items-center justify-center py-10 text-xs text-neutral-500 text-center">
                Need more historical inputs to calculate customized recommendations.
              </div>
            ) : (
              insights.map((insight, idx) => (
                <div 
                  key={idx}
                  className={`p-4 rounded-2xl border text-xs flex gap-3 ${
                    insight.type === 'warning'
                      ? 'bg-rose-500/10 border-rose-500/20 text-rose-700 dark:text-rose-300'
                      : insight.type === 'success'
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                        : 'bg-neutral-200/50 dark:bg-neutral-800/40 border-light-border dark:border-dark-border text-neutral-700 dark:text-neutral-300'
                  }`}
                >
                  <div className="p-1.5 rounded-xl bg-white dark:bg-neutral-800 shadow-sm self-start shrink-0 text-brand-500 dark:text-brand-400">
                    <Activity size={14} />
                  </div>
                  <div>
                    <h4 className="font-bold mb-1">{insight.title}</h4>
                    <p className="leading-relaxed opacity-90">{insight.description}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
