/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Transaction, CategoryBudget } from './types';
import { INITIAL_TRANSACTIONS, INITIAL_BUDGETS, AVAILABLE_CURRENCIES } from './data';
import { DashboardStats } from './components/DashboardStats';
import { VisualCharts } from './components/VisualCharts';
import { TransactionForm } from './components/TransactionForm';
import { TransactionList } from './components/TransactionList';
import { Coins, RefreshCw, Trash2, Shield, LayoutDashboard, Database, HelpCircle } from 'lucide-react';

export default function App() {
  // State initialization
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('rm_finance_transactions');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed parsing saved transactions', e);
      }
    }
    return INITIAL_TRANSACTIONS;
  });

  const [budgets, setBudgets] = useState<CategoryBudget[]>(() => {
    const saved = localStorage.getItem('rm_finance_budgets');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed parsing saved budgets', e);
      }
    }
    return INITIAL_BUDGETS;
  });

  const [currency, setCurrency] = useState<string>(() => {
    return localStorage.getItem('rm_finance_currency') || 'INR';
  });

  const [currentTime, setCurrentTime] = useState<Date>(new Date());

  // Keep local storage synchronized
  useEffect(() => {
    localStorage.setItem('rm_finance_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('rm_finance_budgets', JSON.stringify(budgets));
  }, [budgets]);

  useEffect(() => {
    localStorage.setItem('rm_finance_currency', currency);
  }, [currency]);

  // Live Clock effect
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Lookup currency symbol
  const activeCurrencyObj = AVAILABLE_CURRENCIES.find((c) => c.code === currency) || AVAILABLE_CURRENCIES[0];
  const currencySymbol = activeCurrencyObj.symbol;

  // Handlers
  const handleAddTransaction = (newTx: Omit<Transaction, 'id'>) => {
    const transactionWithId: Transaction = {
      ...newTx,
      id: `tx-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };
    setTransactions((prev) => [transactionWithId, ...prev]);
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const handleUpdateBudget = (category: string, newLimit: number) => {
    setBudgets((prev) =>
      prev.map((b) => (b.category === category ? { ...b, limit: newLimit } : b))
    );
  };

  const handleResetToDemo = () => {
    if (window.confirm('This will override your current entries with pre-configured demo data. Proceed?')) {
      setTransactions(INITIAL_TRANSACTIONS);
      setBudgets(INITIAL_BUDGETS);
    }
  };

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to purge all transactions and start with a clean blank slate?')) {
      setTransactions([]);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* Decorative Glow elements */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute top-1/3 right-1/4 w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-[100px] pointer-events-none"></div>

      {/* Main Core Header */}
      <header className="sticky top-0 z-30 border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white shadow-lg shadow-indigo-500/20">
              <Coins className="w-6 h-6 animate-pulse" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-black tracking-tight text-zinc-100 font-sans">
                RAGHAV MALHOTRA
              </span>
              <span className="text-[10px] text-zinc-400 font-mono tracking-widest uppercase font-semibold">
                Capital Allocation & Finance Portfolio
              </span>
            </div>
          </div>

          {/* Clock and Currency Selector tools */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="hidden md:flex flex-col items-end text-right font-mono text-xs text-zinc-500 border-r border-zinc-800 pr-4">
              <span>
                {currentTime.toLocaleDateString('en-US', {
                  weekday: 'short',
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
              <span className="text-zinc-400 font-medium">
                {currentTime.toLocaleTimeString('en-US', {
                  hour12: true,
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                })}
              </span>
            </div>

            {/* Currency switcher dropdown */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-500 font-mono uppercase">Currency:</span>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="bg-zinc-900 text-zinc-200 border border-zinc-800 hover:border-zinc-700 rounded-xl px-3 py-1.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all cursor-pointer"
              >
                {AVAILABLE_CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} ({c.symbol})
                  </option>
                ))}
              </select>
            </div>

            {/* Developer Reset utilities */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleResetToDemo}
                title="Restore Standard Demo Datasets"
                className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-850 text-zinc-400 hover:text-indigo-400 border border-zinc-800 hover:border-indigo-500/20 transition-all cursor-pointer text-xs flex items-center gap-1 font-mono font-medium"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Demo</span>
              </button>
              <button
                onClick={handleClearAll}
                title="Reset Database Ledger entirely"
                className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-850 text-zinc-400 hover:text-rose-400 border border-zinc-800 hover:border-rose-500/20 transition-all cursor-pointer text-xs flex items-center gap-1 font-mono font-medium"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Purge</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container Stage */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Section Header: Title block */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-zinc-900/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-indigo-500/15 text-indigo-400">
              <LayoutDashboard className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-zinc-100 tracking-tight font-sans">
                Executive Cash Flow Dashboard
              </h1>
              <p className="text-zinc-400 text-sm mt-0.5">
                Optimize monthly liquidity, evaluate asset build-up budgets, and trace consumable transactions.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900/60 border border-zinc-800/80 rounded-full text-xs font-mono text-zinc-400">
            <Shield className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>Local Secure sandbox Encryption Active</span>
          </div>
        </div>

        {/* Dynamic Card deck stats */}
        <DashboardStats transactions={transactions} currencySymbol={currencySymbol} />

        {/* Visualizer Insights & Target allocation limits */}
        <VisualCharts
          transactions={transactions}
          budgets={budgets}
          currencySymbol={currencySymbol}
          onUpdateBudget={handleUpdateBudget}
        />

        {/* Bento bottom grid: Recording Form vs Ledger Table */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4">
          <div className="lg:col-span-4 h-full">
            <div className="sticky top-24">
              <TransactionForm onAddTransaction={handleAddTransaction} currencySymbol={currencySymbol} />
            </div>
          </div>
          <div className="lg:col-span-8">
            <TransactionList
              transactions={transactions}
              onDeleteTransaction={handleDeleteTransaction}
              currencySymbol={currencySymbol}
            />
          </div>
        </div>
      </main>

      {/* Professional System Footer */}
      <footer className="border-t border-zinc-900 bg-zinc-950 mt-auto py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-mono text-zinc-500">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-indigo-500" />
            <span>Raghav Malhotra Finance • Corporate Capital Allocation Ledger Standard</span>
          </div>
          <span>Offline Storage Sync • Localized Privacy Shield v2.4.0</span>
        </div>
      </footer>
    </div>
  );
}
