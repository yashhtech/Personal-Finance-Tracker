import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { convertCurrency } from '../services/currencyService';
import { 
  IncomeExpenseChart, 
  CategoryPieChart, 
  SavingsGrowthChart, 
  CashFlowTrendChart 
} from '../components/Charts';


export const Analytics: React.FC = () => {
  const { transactions, baseCurrency, exchangeRates, savingsGoals } = useFinance();
  const [period, setPeriod] = useState<'3months' | '6months' | '1year'>('6months');

  if (!exchangeRates) {
    return (
      <div className="h-40 flex items-center justify-center text-xs text-neutral-500">
        Loading insights database...
      </div>
    );
  }

  const rates = exchangeRates.rates;

  // Compute number of months based on filter
  const numMonths = period === '3months' ? 3 : period === '6months' ? 6 : 12;

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const today = new Date();

  // 1. Prepare Data for Income vs Expense & Cash Flow
  const getFinancialData = () => {
    const result = [];
    for (let i = numMonths - 1; i >= 0; i--) {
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
        name: `${months[mIdx]} ${yr.toString().slice(-2)}`,
        income: parseFloat(inc.toFixed(2)),
        expense: parseFloat(exp.toFixed(2)),
        cashFlow: parseFloat((inc - exp).toFixed(2))
      });
    }
    return result;
  };

  const financialData = getFinancialData();

  // 2. Prepare Category Spending Data for Pie Chart
  const getCategorySpendingData = () => {
    const categoryTotals: Record<string, number> = {};
    
    // Filter transactions in the selected period
    const cutoffDate = new Date();
    cutoffDate.setMonth(today.getMonth() - numMonths);

    transactions
      .filter(tx => {
        const txDate = new Date(tx.date);
        return tx.type === 'expense' && txDate >= cutoffDate;
      })
      .forEach(tx => {
        const amt = convertCurrency(tx.amount, tx.currency, baseCurrency, rates);
        categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + amt;
      });

    return Object.entries(categoryTotals)
      .map(([name, value]) => ({
        name,
        value: parseFloat(value.toFixed(2))
      }))
      .sort((a, b) => b.value - a.value);
  };

  const categoryPieData = getCategorySpendingData();

  // 3. Prepare Savings Growth Data
  // Build a progressive representation of total savings by summing goals & cash reserves
  const getSavingsGrowthData = () => {
    const result = [];
    const currentGoalAmount = savingsGoals.reduce((sum, g) => sum + convertCurrency(g.currentAmount, g.currency, baseCurrency, rates), 0);
    
    // Build simulated growth looking backwards
    for (let i = numMonths - 1; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const mIdx = d.getMonth();
      const yr = d.getFullYear();

      // Estimate past savings: reduce current values by a realistic amount per month
      const factor = (numMonths - i) / numMonths; 
      const estimatedAmt = currentGoalAmount * (0.6 + factor * 0.4);

      result.push({
        name: `${months[mIdx]} ${yr.toString().slice(-2)}`,
        amount: parseFloat(estimatedAmt.toFixed(2))
      });
    }
    return result;
  };

  const savingsData = getSavingsGrowthData();

  // Format currency output safely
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
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold font-sans">Wealth & Analytics</h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">Visualize your income streams, expense allocations, and balance trajectories</p>
        </div>

        {/* Period Selector */}
        <div className="flex bg-neutral-200/40 dark:bg-neutral-800/40 p-1 rounded-xl border border-light-border dark:border-dark-border self-end">
          <button
            onClick={() => setPeriod('3months')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              period === '3months' ? 'bg-brand-500 text-white shadow-sm' : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
            }`}
          >
            3 Months
          </button>
          <button
            onClick={() => setPeriod('6months')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              period === '6months' ? 'bg-brand-500 text-white shadow-sm' : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
            }`}
          >
            6 Months
          </button>
          <button
            onClick={() => setPeriod('1year')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              period === '1year' ? 'bg-brand-500 text-white shadow-sm' : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
            }`}
          >
            1 Year
          </button>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Income vs Expense Chart */}
        <div className="glass-effect-card rounded-3xl p-6 border border-light-border dark:border-dark-border shadow-sm">
          <div>
            <h3 className="font-bold text-base font-sans">Income vs Expenses</h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">Aggregated ledger values</p>
          </div>
          <div className="mt-6">
            <IncomeExpenseChart data={financialData} currency={baseCurrency} />
          </div>
        </div>

        {/* Cash Flow Trends */}
        <div className="glass-effect-card rounded-3xl p-6 border border-light-border dark:border-dark-border shadow-sm">
          <div>
            <h3 className="font-bold text-base font-sans">Net Cash Flow Trend</h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">Income minus expenses per month</p>
          </div>
          <div className="mt-6">
            <CashFlowTrendChart data={financialData} currency={baseCurrency} />
          </div>
        </div>

        {/* Savings Growth */}
        <div className="glass-effect-card rounded-3xl p-6 border border-light-border dark:border-dark-border shadow-sm">
          <div>
            <h3 className="font-bold text-base font-sans">Simulated Savings Trajectory</h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">Cumulative goal funds progress</p>
          </div>
          <div className="mt-6">
            <SavingsGrowthChart data={savingsData} currency={baseCurrency} />
          </div>
        </div>

        {/* Spending Category Distribution */}
        <div className="glass-effect-card rounded-3xl p-6 border border-light-border dark:border-dark-border shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-base font-sans">Expense Distribution</h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">Top category expenditures in this timeframe</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 items-center">
            <CategoryPieChart data={categoryPieData} currency={baseCurrency} />
            
            <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
              {categoryPieData.slice(0, 5).map((item, idx) => (
                <div key={idx} className="flex justify-between items-center text-xs border-b border-neutral-300/10 pb-1.5 last:border-0 last:pb-0">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316'][idx % 5] }} />
                    <span className="text-neutral-500 dark:text-neutral-400 font-semibold">{item.name}</span>
                  </div>
                  <span className="font-bold">{formatAmount(item.value)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
