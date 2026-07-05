import React, { useState, useMemo, useRef } from 'react';
import { useFinance } from '../context/FinanceContext';
import { convertCurrency } from '../services/currencyService';
import { 
  FileText, 
  Download, 
  Upload, 
  Calendar, 
  DollarSign, 
  Filter, 
  X,
  FileSpreadsheet,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const Reports: React.FC = () => {
  const { 
    transactions, 
    accounts, 
    baseCurrency, 
    exchangeRates, 
    importTransactions 
  } = useFinance();

  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Statement Filters
  const [dateRange, setDateRange] = useState<'month' | 'week' | 'year' | 'custom'>('month');
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(1); // Start of current month
    return d.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [accountFilter, setAccountFilter] = useState('all');

  const [importStatus, setImportStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const rates = exchangeRates?.rates || {};

  // Preset Date Filter adjustments
  const handleRangeChange = (range: 'month' | 'week' | 'year' | 'custom') => {
    setDateRange(range);
    const today = new Date();
    if (range === 'week') {
      const lastWeek = new Date();
      lastWeek.setDate(today.getDate() - 7);
      setStartDate(lastWeek.toISOString().split('T')[0]);
      setEndDate(today.toISOString().split('T')[0]);
    } else if (range === 'month') {
      const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
      setStartDate(firstDay.toISOString().split('T')[0]);
      setEndDate(today.toISOString().split('T')[0]);
    } else if (range === 'year') {
      const firstJan = new Date(today.getFullYear(), 0, 1);
      setStartDate(firstJan.toISOString().split('T')[0]);
      setEndDate(today.toISOString().split('T')[0]);
    }
  };

  // Filtered transactions for the statement table
  const statementTransactions = useMemo(() => {
    return transactions.filter(tx => {
      // Date bounds check
      const txDate = new Date(tx.date);
      const start = new Date(startDate);
      const end = new Date(endDate);
      // Align times to avoid timezone mismatches
      txDate.setHours(0,0,0,0);
      start.setHours(0,0,0,0);
      end.setHours(23,59,59,999);

      if (txDate < start || txDate > end) return false;

      // Type check
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;

      // Category check
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;

      // Account check
      if (accountFilter !== 'all' && tx.accountId !== accountFilter) return false;

      return true;
    });
  }, [transactions, startDate, endDate, typeFilter, categoryFilter, accountFilter]);

  // Export CSV Action
  const handleExportCSV = () => {
    if (statementTransactions.length === 0) return;

    const headers = ['Description', 'Amount', 'Type', 'Category', 'Date', 'Currency', 'Notes'];
    const rows = statementTransactions.map(tx => [
      `"${tx.description.replace(/"/g, '""')}"`,
      tx.amount,
      tx.type,
      tx.category,
      tx.date,
      tx.currency,
      `"${(tx.notes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    
    // Add BOM for proper UTF-8 Excel mapping
    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `aura_statement_${startDate}_to_${endDate}.csv`);
    link.click();
  };

  // Export PDF Action (window.print popup template)
  const handleExportPDF = () => {
    if (statementTransactions.length === 0) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>Aura Financial Statement</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #1f2937; padding: 40px; line-height: 1.5; }
            .header { display: flex; justify-between: space-between; align-items: center; border-bottom: 2px solid #f3f4f6; pb: 20px; margin-bottom: 30px; }
            h1 { font-size: 24px; font-weight: 800; color: #4f46e5; margin: 0; }
            p { font-size: 11px; color: #6b7280; margin: 2px 0 0 0; }
            .meta { font-size: 12px; margin-bottom: 30px; background: #f9fafb; padding: 15px; border-radius: 12px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { padding: 12px 16px; border-bottom: 1px solid #f3f4f6; text-align: left; font-size: 12px; }
            th { background-color: #f9fafb; font-weight: 600; color: #374151; }
            .right { text-align: right; }
            .income { color: #10b981; font-weight: 600; }
            .expense { color: #1f2937; }
            .summary { margin-top: 40px; display: flex; justify-content: flex-end; }
            .summary-card { background: #f9fafb; padding: 20px; border-radius: 16px; width: 250px; }
            .summary-row { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 8px; }
            .summary-row:last-child { margin-bottom: 0; border-top: 1px solid #e5e7eb; pt: 8px; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <h1>AURA FINANCE</h1>
              <p>Wealth Statements & Auditing</p>
            </div>
            <div style="text-align: right;">
              <p style="font-weight: 600; color: #374151;">Statement Period</p>
              <p>${startDate} to ${endDate}</p>
            </div>
          </div>
          
          <div class="meta">
            <strong>Statement Summary</strong><br/>
            Transactions analyzed: ${statementTransactions.length}<br/>
            Reporting currency: ${baseCurrency} (real-time rates applied)
          </div>

          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Category</th>
                <th>Account</th>
                <th class="right">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${statementTransactions.map(tx => `
                <tr>
                  <td>${tx.date}</td>
                  <td><strong>${tx.description}</strong></td>
                  <td>${tx.category}</td>
                  <td>${accounts.find(a => a.id === tx.accountId)?.name || 'Account'}</td>
                  <td class="right ${tx.type === 'income' ? 'income' : 'expense'}">
                    ${tx.type === 'income' ? '+' : '-'}${tx.currency} ${tx.amount.toFixed(2)}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          
          <script>
            window.onload = function() {
              window.print();
              window.close();
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Parse & Import CSV File
  const handleImportCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        if (!text) throw new Error('File is empty');

        const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');
        if (lines.length < 2) throw new Error('Insufficient rows. Header and at least one data row required.');

        // Parse Header
        const headers = lines[0].split(',').map(h => h.replace(/^["']|["']$/g, '').trim().toLowerCase());
        
        // Find column indices
        const descIdx = headers.indexOf('description');
        const amountIdx = headers.indexOf('amount');
        const typeIdx = headers.indexOf('type');
        const catIdx = headers.indexOf('category');
        const dateIdx = headers.indexOf('date');
        const currIdx = headers.indexOf('currency');
        const notesIdx = headers.indexOf('notes');

        if (descIdx === -1 || amountIdx === -1 || typeIdx === -1) {
          throw new Error('Required columns missing. Ensure "Description", "Amount", and "Type" are present in the header.');
        }

        const importedTransactions: any[] = [];

        // Parse Rows
        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i].split(',').map(c => c.replace(/^["']|["']$/g, '').trim());
          if (cols.length < headers.length) continue; // skip broken lines

          const description = cols[descIdx];
          const amount = parseFloat(cols[amountIdx]);
          const rawType = cols[typeIdx].toLowerCase();
          const type = rawType === 'income' || rawType === 'deposit' ? 'income' : 'expense';
          const category = catIdx !== -1 ? cols[catIdx] : 'Other';
          const date = dateIdx !== -1 ? cols[dateIdx] : new Date().toISOString().split('T')[0];
          const currency = currIdx !== -1 ? cols[currIdx] : 'USD';
          const notes = notesIdx !== -1 ? cols[notesIdx] : '';

          if (!description || isNaN(amount)) continue; // skip invalid inputs

          importedTransactions.push({
            description,
            amount,
            type,
            category,
            date,
            accountId: accounts[0]?.id || 'acc-1', // Default to first account
            currency,
            isRecurring: false,
            notes
          });
        }

        if (importedTransactions.length === 0) throw new Error('No valid transactions parsed from file.');

        importTransactions(importedTransactions);
        setImportStatus({
          type: 'success',
          message: `Successfully imported ${importedTransactions.length} transactions into Ledger.`
        });
      } catch (error: any) {
        setImportStatus({
          type: 'error',
          message: error.message || 'Parsing failed.'
        });
      }
    };
    reader.readAsText(file);
    // Reset file input value so same file can be re-uploaded
    e.target.value = '';
  };

  const CATEGORIES = ['Food', 'Shopping', 'Bills', 'Salary', 'Investment', 'Travel', 'Healthcare', 'Education', 'Entertainment', 'Subscriptions', 'Other'];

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
      <div>
        <h2 className="text-2xl font-bold font-sans">Statements & Audit</h2>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">Export logs or import external bank CSV files</p>
      </div>

      {/* Import Status Alert */}
      <AnimatePresence>
        {importStatus && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`p-4 rounded-xl text-xs flex gap-2 items-center justify-between ${
              importStatus.type === 'success' 
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' 
                : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
            }`}
          >
            <div className="flex items-center gap-2">
              <AlertCircle size={14} className="shrink-0" />
              <span>{importStatus.message}</span>
            </div>
            <button onClick={() => setImportStatus(null)} className="p-0.5 rounded-lg hover:bg-neutral-200/50">
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Statement Configuration */}
        <div className="glass-effect-card rounded-2xl p-6 border border-light-border dark:border-dark-border shadow-sm space-y-6 self-start">
          <h3 className="font-bold text-base font-sans flex items-center gap-2">
            <Filter size={18} className="text-brand-500" />
            Statements Filter
          </h3>

          <div className="space-y-4">
            {/* Range Presets */}
            <div>
              <label className="text-[10px] font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-widest block mb-1.5">Range Preset</label>
              <div className="grid grid-cols-4 bg-neutral-200/40 dark:bg-neutral-800/40 p-1 rounded-xl border border-light-border dark:border-dark-border text-center text-xs font-semibold">
                {(['week', 'month', 'year', 'custom'] as const).map(p => (
                  <button
                    key={p}
                    onClick={() => handleRangeChange(p)}
                    className={`py-1.5 rounded-lg transition-all capitalize ${
                      dateRange === p ? 'bg-brand-500 text-white shadow-sm' : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
                    }`}
                  >
                    {p === 'week' ? 'Weekly' : p === 'month' ? 'Monthly' : p === 'year' ? 'Yearly' : 'Custom'}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Dates */}
            {dateRange === 'custom' && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="grid grid-cols-2 gap-3"
              >
                <div>
                  <label className="text-[10px] font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-widest block mb-1">Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-neutral-200/30 dark:bg-neutral-800/30 border border-light-border dark:border-dark-border rounded-xl py-2 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-widest block mb-1">End Date</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-neutral-200/30 dark:bg-neutral-800/30 border border-light-border dark:border-dark-border rounded-xl py-2 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                  />
                </div>
              </motion.div>
            )}

            {/* Advanced Filters */}
            <div>
              <label className="text-[10px] font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-widest block mb-1">Type</label>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as any)}
                className="w-full bg-neutral-200/30 dark:bg-neutral-800/30 border border-light-border dark:border-dark-border rounded-xl py-2 px-3 text-xs focus:outline-none cursor-pointer"
              >
                <option value="all">All Types</option>
                <option value="income">Income Only</option>
                <option value="expense">Expense Only</option>
              </select>
            </div>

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
          </div>

          {/* Action Triggers */}
          <div className="border-t border-neutral-300/10 pt-4 space-y-2">
            <button
              onClick={handleExportCSV}
              disabled={statementTransactions.length === 0}
              className="w-full py-2.5 rounded-xl bg-neutral-200/40 dark:bg-neutral-800/40 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors text-xs font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <Download size={14} />
              Export UTF-8 CSV (Excel)
            </button>
            <button
              onClick={handleExportPDF}
              disabled={statementTransactions.length === 0}
              className="w-full py-2.5 rounded-xl bg-neutral-200/40 dark:bg-neutral-800/40 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors text-xs font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <FileText size={14} />
              Export Statement PDF
            </button>
            
            {/* File Import Trigger */}
            <div className="pt-2">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImportCSV}
                accept=".csv"
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2.5 rounded-xl bg-gradient-to-tr from-brand-600 to-violet-600 hover:shadow-lg text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Upload size={14} />
                Import Bank statement (CSV)
              </button>
            </div>
          </div>
        </div>

        {/* Right column: Statement Log Preview */}
        <div className="lg:col-span-2 glass-effect-card rounded-2xl border border-light-border dark:border-dark-border shadow-sm flex flex-col justify-between overflow-hidden">
          <div className="p-6 border-b border-neutral-300/10 bg-neutral-200/10 dark:bg-neutral-800/10 flex justify-between items-center">
            <div>
              <h3 className="font-bold text-sm">Statement Statement</h3>
              <p className="text-[10px] text-neutral-500 dark:text-neutral-400 mt-0.5">Showing logs from {startDate} to {endDate}</p>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-brand-500/10 text-brand-500">
              Rows: {statementTransactions.length}
            </span>
          </div>

          <div className="flex-1 overflow-auto max-h-[460px]">
            {statementTransactions.length === 0 ? (
              <div className="py-24 text-center text-xs text-neutral-500">
                <FileText className="w-10 h-10 mx-auto mb-2 text-neutral-400 opacity-60" />
                No logs recorded for this parameter set.
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-neutral-300/10 text-neutral-500 dark:text-neutral-400 uppercase tracking-widest text-[10px] font-bold">
                    <th className="py-3 px-6">Date</th>
                    <th className="py-3 px-6">Description</th>
                    <th className="py-3 px-6">Category</th>
                    <th className="py-3 px-6 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-300/10">
                  {statementTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-neutral-200/15 dark:hover:bg-neutral-800/15 transition-all">
                      <td className="py-3.5 px-6 whitespace-nowrap text-neutral-500">{tx.date}</td>
                      <td className="py-3.5 px-6">
                        <strong className="text-sm font-semibold truncate block max-w-xs">{tx.description}</strong>
                      </td>
                      <td className="py-3.5 px-6 whitespace-nowrap">
                        <span className="bg-neutral-200/50 dark:bg-neutral-800/50 px-2 py-0.5 rounded text-[10px] font-semibold uppercase">{tx.category}</span>
                      </td>
                      <td className="py-3.5 px-6 text-right whitespace-nowrap font-bold">
                        <span className={tx.type === 'income' ? 'text-emerald-500' : 'text-neutral-800 dark:text-neutral-200'}>
                          {tx.type === 'income' ? '+' : '-'}{formatAmount(tx.amount, tx.currency)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
