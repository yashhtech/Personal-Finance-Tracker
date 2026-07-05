export type TransactionType = 'income' | 'expense';

export type RecurringInterval = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface Transaction {
  id: string;
  description: string;
  amount: number; // Stored in the local transaction currency
  type: TransactionType;
  category: string;
  date: string; // YYYY-MM-DD
  accountId: string;
  currency: string;
  isRecurring: boolean;
  recurringInterval?: RecurringInterval;
  notes?: string;
}

export interface Budget {
  id: string;
  category: string;
  limit: number;
  currency: string;
  period: 'monthly' | 'yearly';
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  currency: string;
  targetDate?: string;
  completed: boolean;
}

export type AccountType = 'cash' | 'bank' | 'credit' | 'wallet';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance: number; // Starting/initial balance
  currency: string;
  color: string; // Tailwind gradient/color class or hex
}

export interface CurrencyRates {
  base: string;
  rates: Record<string, number>;
  lastUpdated: string;
}

export interface FinancialInsight {
  type: 'info' | 'warning' | 'success';
  title: string;
  description: string;
  icon: string;
}
