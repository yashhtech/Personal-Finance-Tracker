import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Transaction, Budget, SavingsGoal, Account, CurrencyRates, FinancialInsight } from '../types';
import { fetchExchangeRates, convertCurrency } from '../services/currencyService';
import confetti from 'canvas-confetti';

interface FinanceContextType {
  transactions: Transaction[];
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
  accounts: Account[];
  baseCurrency: string;
  exchangeRates: CurrencyRates | null;
  loadingRates: boolean;
  notifications: string[];
  insights: FinancialInsight[];
  
  // Actions
  addTransaction: (t: Omit<Transaction, 'id'>) => void;
  editTransaction: (t: Transaction) => void;
  deleteTransaction: (id: string) => void;
  importTransactions: (ts: Omit<Transaction, 'id'>[]) => void;
  
  addBudget: (b: Omit<Budget, 'id'>) => void;
  editBudget: (b: Budget) => void;
  deleteBudget: (id: string) => void;
  
  addSavingsGoal: (g: Omit<SavingsGoal, 'id' | 'completed'>) => void;
  editSavingsGoal: (g: SavingsGoal) => void;
  deleteSavingsGoal: (id: string) => void;
  updateSavingsGoalProgress: (id: string, amount: number) => void;
  
  addAccount: (a: Omit<Account, 'id'>) => void;
  editAccount: (a: Account) => void;
  deleteAccount: (id: string) => void;
  
  changeBaseCurrency: (c: string) => void;
  dismissNotification: (index: number) => void;
  triggerCelebration: () => void;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

// Initial Mock Data to WOW the user on first load
const INITIAL_ACCOUNTS: Account[] = [
  { id: 'acc-1', name: 'Chase Checking', type: 'bank', balance: 8450.50, currency: 'USD', color: 'from-blue-600 to-indigo-700' },
  { id: 'acc-2', name: 'Apple Card', type: 'credit', balance: -450.20, currency: 'USD', color: 'from-neutral-700 to-neutral-900' },
  { id: 'acc-3', name: 'Cash Wallet', type: 'wallet', balance: 250.00, currency: 'USD', color: 'from-emerald-500 to-teal-600' },
  { id: 'acc-4', name: 'Robinhood', type: 'bank', balance: 12500.00, currency: 'USD', color: 'from-violet-500 to-fuchsia-600' },
];

const INITIAL_BUDGETS: Budget[] = [
  { id: 'bud-1', category: 'Food', limit: 500, currency: 'USD', period: 'monthly' },
  { id: 'bud-2', category: 'Shopping', limit: 300, currency: 'USD', period: 'monthly' },
  { id: 'bud-3', category: 'Entertainment', limit: 200, currency: 'USD', period: 'monthly' },
  { id: 'bud-4', category: 'Bills', limit: 1200, currency: 'USD', period: 'monthly' },
];

const INITIAL_GOALS: SavingsGoal[] = [
  { id: 'goal-1', name: 'Tesla Model Y', targetAmount: 15000, currentAmount: 12300, currency: 'USD', targetDate: '2026-12-31', completed: false },
  { id: 'goal-2', name: 'Emergency Fund', targetAmount: 10000, currentAmount: 8500, currency: 'USD', targetDate: '2026-09-30', completed: false },
  { id: 'goal-3', name: 'Euro Trip', targetAmount: 3500, currentAmount: 3500, currency: 'USD', targetDate: '2026-06-15', completed: true },
];

const getPastDateStr = (daysAgo: number) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
};

const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: 'tx-1', description: 'Tech Corp Salary', amount: 4800.00, type: 'income', category: 'Salary', date: getPastDateStr(1), accountId: 'acc-1', currency: 'USD', isRecurring: true, recurringInterval: 'monthly', notes: 'Monthly payroll' },
  { id: 'tx-2', description: 'Whole Foods Groceries', amount: 145.30, type: 'expense', category: 'Food', date: getPastDateStr(2), accountId: 'acc-1', currency: 'USD', isRecurring: false, notes: 'Weekly grocery run' },
  { id: 'tx-3', description: 'Netflix Subscription', amount: 19.99, type: 'expense', category: 'Bills', date: getPastDateStr(3), accountId: 'acc-2', currency: 'USD', isRecurring: true, recurringInterval: 'monthly', notes: 'Premium Plan' },
  { id: 'tx-4', description: 'Blue Bottle Coffee', amount: 6.75, type: 'expense', category: 'Food', date: getPastDateStr(0), accountId: 'acc-3', currency: 'USD', isRecurring: false },
  { id: 'tx-5', description: 'Nordstrom Jacket', amount: 189.00, type: 'expense', category: 'Shopping', date: getPastDateStr(4), accountId: 'acc-2', currency: 'USD', isRecurring: false, notes: 'Winter collection jacket' },
  { id: 'tx-6', description: 'Freelance UI Design', amount: 1200.00, type: 'income', category: 'Salary', date: getPastDateStr(5), accountId: 'acc-1', currency: 'USD', isRecurring: false, notes: 'Dashboard design delivery' },
  { id: 'tx-7', description: 'Gas Station Fuel', amount: 55.00, type: 'expense', category: 'Travel', date: getPastDateStr(6), accountId: 'acc-2', currency: 'USD', isRecurring: false },
  { id: 'tx-8', description: 'AMC Cinema Tickets', amount: 32.50, type: 'expense', category: 'Entertainment', date: getPastDateStr(7), accountId: 'acc-3', currency: 'USD', isRecurring: false, notes: 'Movie night with friends' },
  { id: 'tx-9', description: 'Apex Healthcare Checkup', amount: 75.00, type: 'expense', category: 'Healthcare', date: getPastDateStr(8), accountId: 'acc-1', currency: 'USD', isRecurring: false },
  { id: 'tx-10', description: 'Uber Ride', amount: 24.50, type: 'expense', category: 'Travel', date: getPastDateStr(9), accountId: 'acc-2', currency: 'USD', isRecurring: false },
  { id: 'tx-11', description: 'Rent Payment', amount: 1100.00, type: 'expense', category: 'Bills', date: getPastDateStr(12), accountId: 'acc-1', currency: 'USD', isRecurring: true, recurringInterval: 'monthly', notes: 'Apartment rent' },
  { id: 'tx-12', description: 'Gym Membership', amount: 60.00, type: 'expense', category: 'Bills', date: getPastDateStr(14), accountId: 'acc-2', currency: 'USD', isRecurring: true, recurringInterval: 'monthly' },
  { id: 'tx-13', description: 'Apple One Subscription', amount: 37.95, type: 'expense', category: 'Bills', date: getPastDateStr(15), accountId: 'acc-2', currency: 'USD', isRecurring: true, recurringInterval: 'monthly' },
  { id: 'tx-14', description: 'Sushi Dinner', amount: 92.40, type: 'expense', category: 'Food', date: getPastDateStr(11), accountId: 'acc-3', currency: 'USD', isRecurring: false },
  { id: 'tx-15', description: 'Stock Dividend', amount: 45.20, type: 'income', category: 'Investment', date: getPastDateStr(10), accountId: 'acc-4', currency: 'USD', isRecurring: false },
  { id: 'tx-16', description: 'Amazon Echo Dot', amount: 49.99, type: 'expense', category: 'Shopping', date: getPastDateStr(13), accountId: 'acc-2', currency: 'USD', isRecurring: false },
  { id: 'tx-17', description: 'Coursera UI/UX Course', amount: 49.00, type: 'expense', category: 'Education', date: getPastDateStr(16), accountId: 'acc-1', currency: 'USD', isRecurring: false },
  { id: 'tx-18', description: 'Starbucks Coffee', amount: 5.50, type: 'expense', category: 'Food', date: getPastDateStr(18), accountId: 'acc-3', currency: 'USD', isRecurring: false },
  { id: 'tx-19', description: 'Spotify Family Plan', amount: 16.99, type: 'expense', category: 'Bills', date: getPastDateStr(20), accountId: 'acc-2', currency: 'USD', isRecurring: true, recurringInterval: 'monthly' },
  { id: 'tx-20', description: 'Dinner with Client', amount: 154.00, type: 'expense', category: 'Food', date: getPastDateStr(22), accountId: 'acc-1', currency: 'USD', isRecurring: false }
];

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [baseCurrency, setBaseCurrency] = useState<string>(() => localStorage.getItem('baseCurrency') || 'USD');
  const [exchangeRates, setExchangeRates] = useState<CurrencyRates | null>(null);
  const [loadingRates, setLoadingRates] = useState<boolean>(true);
  
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const local = localStorage.getItem('transactions');
    return local ? JSON.parse(local) : INITIAL_TRANSACTIONS;
  });
  
  const [budgets, setBudgets] = useState<Budget[]>(() => {
    const local = localStorage.getItem('budgets');
    return local ? JSON.parse(local) : INITIAL_BUDGETS;
  });
  
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>(() => {
    const local = localStorage.getItem('savingsGoals');
    return local ? JSON.parse(local) : INITIAL_GOALS;
  });
  
  const [accounts, setAccounts] = useState<Account[]>(() => {
    const local = localStorage.getItem('accounts');
    return local ? JSON.parse(local) : INITIAL_ACCOUNTS;
  });

  const [notifications, setNotifications] = useState<string[]>([]);
  const [insights, setInsights] = useState<FinancialInsight[]>([]);

  // Fetch Exchange Rates on baseCurrency change
  useEffect(() => {
    const updateRates = async () => {
      setLoadingRates(true);
      const data = await fetchExchangeRates(baseCurrency);
      setExchangeRates(data);
      setLoadingRates(false);
    };
    updateRates();
  }, [baseCurrency]);

  // Sync back to local storage
  useEffect(() => {
    localStorage.setItem('transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('budgets', JSON.stringify(budgets));
  }, [budgets]);

  useEffect(() => {
    localStorage.setItem('savingsGoals', JSON.stringify(savingsGoals));
  }, [savingsGoals]);

  useEffect(() => {
    localStorage.setItem('accounts', JSON.stringify(accounts));
  }, [accounts]);

  // Trigger celebration (confetti)
  const triggerCelebration = () => {
    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  // Run scheduler on load for recurring payments & notifications
  useEffect(() => {
    if (!exchangeRates) return;
    
    const activeNotifications: string[] = [];
    const derivedInsights: FinancialInsight[] = [];
    
    // 1. Check budget limits exceeded
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    const monthlyExpensesByCategory = transactions
      .filter(tx => {
        const txDate = new Date(tx.date);
        return tx.type === 'expense' && txDate.getMonth() === currentMonth && txDate.getFullYear() === currentYear;
      })
      .reduce((acc, tx) => {
        // Convert to base currency for aggregated reports
        const baseAmount = convertCurrency(tx.amount, tx.currency, baseCurrency, exchangeRates.rates);
        acc[tx.category] = (acc[tx.category] || 0) + baseAmount;
        return acc;
      }, {} as Record<string, number>);

    budgets.forEach(b => {
      const currentExpense = monthlyExpensesByCategory[b.category] || 0;
      const budgetLimitInBase = convertCurrency(b.limit, b.currency, baseCurrency, exchangeRates.rates);
      if (currentExpense > budgetLimitInBase) {
        activeNotifications.push(`Budget limit exceeded for "${b.category}"! Spended: ${baseCurrency} ${currentExpense.toFixed(2)} / Limit: ${baseCurrency} ${budgetLimitInBase.toFixed(2)}`);
      } else if (currentExpense > budgetLimitInBase * 0.8) {
        activeNotifications.push(`Warning: You have used over 80% of your "${b.category}" budget.`);
      }
    });

    // 2. Check upcoming recurring transactions (due in next 3 days)
    const today = new Date();
    transactions.forEach(tx => {
      if (tx.isRecurring && tx.type === 'expense') {
        const txDate = new Date(tx.date);
        // Find next due date (for monthly, it's next month same day)
        let nextDueDate = new Date(txDate);
        if (tx.recurringInterval === 'monthly') {
          nextDueDate.setMonth(today.getMonth());
          if (nextDueDate < today) {
            nextDueDate.setMonth(today.getMonth() + 1);
          }
        } else if (tx.recurringInterval === 'weekly') {
          const diffTime = Math.abs(today.getTime() - txDate.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          const remainder = diffDays % 7;
          nextDueDate = new Date(today);
          nextDueDate.setDate(today.getDate() + (7 - remainder));
        }

        const diffTime = nextDueDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays <= 3 && diffDays >= 0) {
          activeNotifications.push(`Upcoming recurring payment: "${tx.description}" (${tx.currency} ${tx.amount.toFixed(2)}) is due in ${diffDays} day(s).`);
        }
      }
    });

    // 3. Compute Financial Insights
    // High expense category
    let highestCat = '';
    let highestAmt = 0;
    Object.entries(monthlyExpensesByCategory).forEach(([cat, amt]) => {
      if (amt > highestAmt) {
        highestAmt = amt;
        highestCat = cat;
      }
    });
    if (highestCat) {
      derivedInsights.push({
        type: 'warning',
        title: 'Highest Expense Category',
        description: `You've spent the most on "${highestCat}" (${baseCurrency} ${highestAmt.toFixed(2)}) this month. Consider checking your budget.`,
        icon: 'TrendingUp'
      });
    }

    // Savings rate
    const monthlyIncome = transactions
      .filter(tx => {
        const txDate = new Date(tx.date);
        return tx.type === 'income' && txDate.getMonth() === currentMonth && txDate.getFullYear() === currentYear;
      })
      .reduce((sum, tx) => sum + convertCurrency(tx.amount, tx.currency, baseCurrency, exchangeRates.rates), 0);

    const monthlyExpense = transactions
      .filter(tx => {
        const txDate = new Date(tx.date);
        return tx.type === 'expense' && txDate.getMonth() === currentMonth && txDate.getFullYear() === currentYear;
      })
      .reduce((sum, tx) => sum + convertCurrency(tx.amount, tx.currency, baseCurrency, exchangeRates.rates), 0);

    if (monthlyIncome > 0) {
      const savingsRate = ((monthlyIncome - monthlyExpense) / monthlyIncome) * 100;
      derivedInsights.push({
        type: savingsRate > 20 ? 'success' : 'info',
        title: 'Monthly Savings Rate',
        description: `Your savings rate for this month is ${savingsRate.toFixed(1)}%. ${savingsRate > 20 ? "Awesome work! You are building wealth rapidly." : "Try to aim for at least 20% by cutting small daily expenses."}`,
        icon: 'PiggyBank'
      });
    }

    // Account check: high credit card balance
    const totalCredit = accounts
      .filter(a => a.type === 'credit')
      .reduce((sum, a) => sum + convertCurrency(Math.abs(a.balance), a.currency, baseCurrency, exchangeRates.rates), 0);
    if (totalCredit > 1000) {
      derivedInsights.push({
        type: 'warning',
        title: 'High Credit Card Utilization',
        description: `Your credit card balance is ${baseCurrency} ${totalCredit.toFixed(2)}. Pay it off to avoid interest charges and boost your credit score.`,
        icon: 'CreditCard'
      });
    } else {
      derivedInsights.push({
        type: 'success',
        title: 'Healthy Liquidity',
        description: 'Your cash reserve is stable and credit usage is low. You are in a good position to invest.',
        icon: 'Activity'
      });
    }

    setNotifications(activeNotifications);
    setInsights(derivedInsights);
  }, [transactions, budgets, savingsGoals, accounts, baseCurrency, exchangeRates]);

  // Transaction Actions
  const addTransaction = (t: Omit<Transaction, 'id'>) => {
    const newTx: Transaction = {
      ...t,
      id: `tx-${Date.now()}`
    };
    setTransactions(prev => [newTx, ...prev]);

    // Automatically update the associated account balance
    setAccounts(prevAccs => prevAccs.map(acc => {
      if (acc.id === t.accountId) {
        const delta = t.type === 'income' ? t.amount : -t.amount;
        return { ...acc, balance: acc.balance + delta };
      }
      return acc;
    }));
  };

  const editTransaction = (t: Transaction) => {
    // We must revert previous transaction's effect on account balance, then apply new transaction's effect
    const oldTx = transactions.find(tx => tx.id === t.id);
    if (!oldTx) return;

    setTransactions(prev => prev.map(tx => tx.id === t.id ? t : tx));

    setAccounts(prevAccs => prevAccs.map(acc => {
      let balance = acc.balance;
      // Revert old transaction
      if (acc.id === oldTx.accountId) {
        const oldDelta = oldTx.type === 'income' ? oldTx.amount : -oldTx.amount;
        balance -= oldDelta;
      }
      // Apply new transaction
      if (acc.id === t.accountId) {
        const newDelta = t.type === 'income' ? t.amount : -t.amount;
        balance += newDelta;
      }
      return { ...acc, balance };
    }));
  };

  const deleteTransaction = (id: string) => {
    const oldTx = transactions.find(tx => tx.id === id);
    if (!oldTx) return;

    setTransactions(prev => prev.filter(tx => tx.id !== id));

    // Revert balance effect
    setAccounts(prevAccs => prevAccs.map(acc => {
      if (acc.id === oldTx.accountId) {
        const delta = oldTx.type === 'income' ? oldTx.amount : -oldTx.amount;
        return { ...acc, balance: acc.balance - delta };
      }
      return acc;
    }));
  };

  const importTransactions = (imported: Omit<Transaction, 'id'>[]) => {
    const finalTxs = imported.map((t, idx) => ({
      ...t,
      id: `tx-import-${Date.now()}-${idx}`
    }));
    setTransactions(prev => [...finalTxs, ...prev]);

    // Apply adjustments to account balances
    setAccounts(prevAccs => prevAccs.map(acc => {
      let balance = acc.balance;
      finalTxs.forEach(t => {
        if (t.accountId === acc.id) {
          const delta = t.type === 'income' ? t.amount : -t.amount;
          balance += delta;
        }
      });
      return { ...acc, balance };
    }));
  };

  // Budget Actions
  const addBudget = (b: Omit<Budget, 'id'>) => {
    const newBudget: Budget = { ...b, id: `bud-${Date.now()}` };
    setBudgets(prev => [...prev, newBudget]);
  };

  const editBudget = (b: Budget) => {
    setBudgets(prev => prev.map(item => item.id === b.id ? b : item));
  };

  const deleteBudget = (id: string) => {
    setBudgets(prev => prev.filter(item => item.id !== id));
  };

  // Savings Goal Actions
  const addSavingsGoal = (g: Omit<SavingsGoal, 'id' | 'completed'>) => {
    const newGoal: SavingsGoal = {
      ...g,
      id: `goal-${Date.now()}`,
      completed: g.currentAmount >= g.targetAmount
    };
    setSavingsGoals(prev => [...prev, newGoal]);
    if (newGoal.completed) {
      triggerCelebration();
    }
  };

  const editSavingsGoal = (g: SavingsGoal) => {
    const wasCompleted = savingsGoals.find(item => item.id === g.id)?.completed;
    const isCompleted = g.currentAmount >= g.targetAmount;
    const updatedGoal = { ...g, completed: isCompleted };
    
    setSavingsGoals(prev => prev.map(item => item.id === g.id ? updatedGoal : item));
    
    if (!wasCompleted && isCompleted) {
      triggerCelebration();
    }
  };

  const deleteSavingsGoal = (id: string) => {
    setSavingsGoals(prev => prev.filter(item => item.id !== id));
  };

  const updateSavingsGoalProgress = (id: string, amount: number) => {
    setSavingsGoals(prev => prev.map(g => {
      if (g.id === id) {
        const newAmt = Math.max(0, g.currentAmount + amount);
        const wasCompleted = g.completed;
        const isCompleted = newAmt >= g.targetAmount;
        if (!wasCompleted && isCompleted) {
          setTimeout(triggerCelebration, 100);
        }
        return { ...g, currentAmount: newAmt, completed: isCompleted };
      }
      return g;
    }));
  };

  // Account Actions
  const addAccount = (a: Omit<Account, 'id'>) => {
    const newAcc: Account = { ...a, id: `acc-${Date.now()}` };
    setAccounts(prev => [...prev, newAcc]);
  };

  const editAccount = (a: Account) => {
    setAccounts(prev => prev.map(item => item.id === a.id ? a : item));
  };

  const deleteAccount = (id: string) => {
    setAccounts(prev => prev.filter(item => item.id !== id));
    // Remove transactions associated with this account or update their accountId?
    // We'll delete them to maintain consistency
    setTransactions(prev => prev.filter(tx => tx.accountId !== id));
  };

  const changeBaseCurrency = (c: string) => {
    setBaseCurrency(c);
    localStorage.setItem('baseCurrency', c);
  };

  const dismissNotification = (index: number) => {
    setNotifications(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <FinanceContext.Provider
      value={{
        transactions,
        budgets,
        savingsGoals,
        accounts,
        baseCurrency,
        exchangeRates,
        loadingRates,
        notifications,
        insights,
        addTransaction,
        editTransaction,
        deleteTransaction,
        importTransactions,
        addBudget,
        editBudget,
        deleteBudget,
        addSavingsGoal,
        editSavingsGoal,
        deleteSavingsGoal,
        updateSavingsGoalProgress,
        addAccount,
        editAccount,
        deleteAccount,
        changeBaseCurrency,
        dismissNotification,
        triggerCelebration
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
};
