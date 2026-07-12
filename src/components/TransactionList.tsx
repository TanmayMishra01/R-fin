/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Transaction, TransactionType } from '../types';
import { CATEGORIES } from '../data';
import { CategoryIcon } from './CategoryIcon';
import { Search, Filter, Trash2, ArrowUpDown, Download, CheckSquare, RefreshCw, XCircle } from 'lucide-react';

interface TransactionListProps {
  transactions: Transaction[];
  onDeleteTransaction: (id: string) => void;
  currencySymbol: string;
}

type SortOption = 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc';

export const TransactionList: React.FC<TransactionListProps> = ({
  transactions,
  onDeleteTransaction,
  currencySymbol,
}) => {
  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('date-desc');

  const formatCurrency = (val: number) => {
    return `${currencySymbol}${val.toLocaleString('en-IN', {
      maximumFractionDigits: 0,
    })}`;
  };

  // Get list of unique categories actually present in the logged items
  const uniqueCategories = useMemo(() => {
    return Array.from(new Set(transactions.map((t) => t.category))).sort();
  }, [transactions]);

  // Handle Search & Filter calculations
  const filteredAndSortedTransactions = useMemo(() => {
    let result = [...transactions];

    // Search query filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(query) ||
          t.category.toLowerCase().includes(query) ||
          (t.notes && t.notes.toLowerCase().includes(query)) ||
          t.amount.toString().includes(query)
      );
    }

    // Type filter
    if (typeFilter !== 'all') {
      result = result.filter((t) => t.type === typeFilter);
    }

    // Category filter
    if (categoryFilter !== 'all') {
      result = result.filter((t) => t.category === categoryFilter);
    }

    // Sorting
    result.sort((a, b) => {
      switch (sortBy) {
        case 'date-desc':
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        case 'date-asc':
          return new Date(a.date).getTime() - new Date(b.date).getTime();
        case 'amount-desc':
          return b.amount - a.amount;
        case 'amount-asc':
          return a.amount - b.amount;
        default:
          return 0;
      }
    });

    return result;
  }, [transactions, searchQuery, typeFilter, categoryFilter, sortBy]);

  // Clear filters
  const resetFilters = () => {
    setSearchQuery('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setSortBy('date-desc');
  };

  // Export transactions to CSV
  const handleExportCSV = () => {
    if (transactions.length === 0) return;

    const headers = ['ID', 'Title', 'Amount', 'Type', 'Category', 'Date', 'Notes'];
    const rows = transactions.map((t) => [
      t.id,
      `"${t.title.replace(/"/g, '""')}"`,
      t.amount,
      t.type,
      t.category,
      t.date,
      t.notes ? `"${t.notes.replace(/"/g, '""')}"` : '',
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'raghav_malhotra_finance_transactions.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-6 rounded-2xl border border-zinc-800/60 bg-zinc-950/40 backdrop-blur-md flex flex-col">
      {/* List Header and Controls */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-zinc-100 font-bold text-lg mb-1 tracking-tight">Ledger Journal</h3>
          <p className="text-zinc-500 text-xs font-mono tracking-wider uppercase">Audited Ledger History</p>
        </div>

        {/* Search, Download Export, Reset buttons */}
        <div className="flex items-center gap-2.5 w-full lg:w-auto">
          <div className="relative flex-1 lg:w-64">
            <Search className="absolute left-3.5 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              placeholder="Search Ledger Records..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-900/80 text-zinc-100 border border-zinc-800 rounded-xl pl-10 pr-4 py-2 text-sm font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all placeholder:text-zinc-600"
            />
          </div>

          <button
            onClick={handleExportCSV}
            title="Export Ledger to CSV Spreadsheet"
            className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-850 text-zinc-300 hover:text-zinc-100 border border-zinc-800 hover:border-zinc-700 transition-all cursor-pointer flex items-center justify-center shrink-0"
          >
            <Download className="w-4.5 h-4.5" />
          </button>

          {(searchQuery || typeFilter !== 'all' || categoryFilter !== 'all') && (
            <button
              onClick={resetFilters}
              title="Reset Filters"
              className="p-2 rounded-xl bg-indigo-950/40 border border-indigo-900/40 text-indigo-400 hover:bg-indigo-900/40 hover:text-indigo-200 transition-all cursor-pointer flex items-center justify-center shrink-0"
            >
              <RefreshCw className="w-4.5 h-4.5" />
            </button>
          )}
        </div>
      </div>

      {/* Advanced Filters block */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 p-4 rounded-xl border border-zinc-900 bg-zinc-900/10">
        {/* Type Filter */}
        <div className="flex flex-col space-y-1.5">
          <span className="text-[10px] text-zinc-500 font-mono tracking-wider uppercase">Filter Flow Type</span>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-zinc-900 text-zinc-300 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="all">All Flows (In/Out/Assets)</option>
            <option value="income">Inflows (Income)</option>
            <option value="expense">Outflows (Expenses)</option>
            <option value="investment">Wealth Building (Investments)</option>
          </select>
        </div>

        {/* Category Filter */}
        <div className="flex flex-col space-y-1.5">
          <span className="text-[10px] text-zinc-500 font-mono tracking-wider uppercase">Filter Category</span>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-zinc-900 text-zinc-300 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="all">All Classifications</option>
            {uniqueCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Sort Controls */}
        <div className="flex flex-col space-y-1.5">
          <span className="text-[10px] text-zinc-500 font-mono tracking-wider uppercase">Sort Sequence</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="bg-zinc-900 text-zinc-300 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="date-desc">Newest Activity (First)</option>
            <option value="date-asc">Oldest Activity (First)</option>
            <option value="amount-desc">Amount: High to Low</option>
            <option value="amount-asc">Amount: Low to High</option>
          </select>
        </div>
      </div>

      {/* Main Table and Mobile Cards list */}
      {filteredAndSortedTransactions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center border border-dashed border-zinc-800/80 rounded-xl bg-zinc-900/10">
          <XCircle className="w-12 h-12 text-zinc-700 mb-3 stroke-1" />
          <span className="text-zinc-400 font-semibold text-base">No Matching Entries Found</span>
          <span className="text-zinc-600 text-xs mt-1 max-w-sm">
            Try resetting active filters or refine your search query to display ledger logs.
          </span>
          {(searchQuery || typeFilter !== 'all' || categoryFilter !== 'all') && (
            <button
              onClick={resetFilters}
              className="mt-4 px-4 py-2 text-xs font-semibold bg-zinc-800 hover:bg-zinc-750 text-zinc-300 rounded-lg border border-zinc-700 transition-all cursor-pointer"
            >
              Reset Search Parameters
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto rounded-xl border border-zinc-900">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-900/60 text-zinc-400 font-mono text-[10px] uppercase tracking-widest border-b border-zinc-800">
                  <th className="py-4 px-5">Activity Details</th>
                  <th className="py-4 px-5">Classification</th>
                  <th className="py-4 px-5">Date</th>
                  <th className="py-4 px-5 text-right">Magnitude</th>
                  <th className="py-4 px-5 text-center">Admin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900/60">
                {filteredAndSortedTransactions.map((t) => {
                  // Get associated style configuration
                  const config = CATEGORIES.find((c) => c.name === t.category) || {
                    name: t.category,
                    type: t.type,
                    color: t.type === 'income' ? '#10b981' : t.type === 'expense' ? '#ef4444' : '#6366f1',
                    iconName: 'HelpCircle',
                  };

                  return (
                    <tr
                      key={t.id}
                      className="hover:bg-zinc-900/30 transition-all duration-150 group"
                    >
                      {/* Name/Notes block */}
                      <td className="py-4 px-5">
                        <div className="flex flex-col max-w-md">
                          <span className="text-sm font-semibold text-zinc-200 group-hover:text-indigo-400 transition-colors">
                            {t.title}
                          </span>
                          {t.notes && (
                            <span className="text-xs text-zinc-500 mt-0.5 truncate italic font-light">
                              {t.notes}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Category Badge */}
                      <td className="py-4 px-5">
                        <span
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold font-sans tracking-wide border"
                          style={{
                            backgroundColor: `${config.color}10`,
                            color: config.color,
                            borderColor: `${config.color}25`,
                          }}
                        >
                          <CategoryIcon name={config.iconName} className="w-3.5 h-3.5" />
                          {t.category}
                        </span>
                      </td>

                      {/* Date */}
                      <td className="py-4 px-5">
                        <span className="text-xs text-zinc-400 font-mono">
                          {new Date(t.date).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </td>

                      {/* Amount with conditional colors */}
                      <td className="py-4 px-5 text-right">
                        <span
                          className={`text-sm font-extrabold font-mono tracking-tight ${
                            t.type === 'income'
                              ? 'text-emerald-400 shadow-[inset_0_0_8px_rgba(16,185,129,0.05)]'
                              : t.type === 'expense'
                              ? 'text-rose-400'
                              : 'text-purple-400'
                          }`}
                        >
                          {t.type === 'income' ? '+' : t.type === 'expense' ? '-' : '•'}{' '}
                          {formatCurrency(t.amount)}
                        </span>
                      </td>

                      {/* Delete Trigger */}
                      <td className="py-4 px-5 text-center">
                        <button
                          onClick={() => onDeleteTransaction(t.id)}
                          className="p-1.5 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg border border-transparent hover:border-rose-500/15 transition-all cursor-pointer opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacking Cards View */}
          <div className="md:hidden flex flex-col gap-4">
            {filteredAndSortedTransactions.map((t) => {
              const config = CATEGORIES.find((c) => c.name === t.category) || {
                name: t.category,
                type: t.type,
                color: t.type === 'income' ? '#10b981' : t.type === 'expense' ? '#ef4444' : '#6366f1',
                iconName: 'HelpCircle',
              };

              return (
                <div
                  key={t.id}
                  className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/20 flex flex-col gap-3"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-zinc-200">{t.title}</span>
                      <span className="text-xs text-zinc-500 font-mono mt-0.5">
                        {new Date(t.date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>

                    <span
                      className={`text-sm font-extrabold font-mono ${
                        t.type === 'income'
                          ? 'text-emerald-400'
                          : t.type === 'expense'
                          ? 'text-rose-400'
                          : 'text-purple-400'
                      }`}
                    >
                      {t.type === 'income' ? '+' : t.type === 'expense' ? '-' : '•'} {formatCurrency(t.amount)}
                    </span>
                  </div>

                  {t.notes && <p className="text-xs text-zinc-400 italic bg-zinc-950/20 p-2 rounded border border-zinc-800/40">{t.notes}</p>}

                  <div className="flex justify-between items-center border-t border-zinc-900 pt-3">
                    <span
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold font-sans border"
                      style={{
                        backgroundColor: `${config.color}10`,
                        color: config.color,
                        borderColor: `${config.color}20`,
                      }}
                    >
                      <CategoryIcon name={config.iconName} className="w-3.5 h-3.5" />
                      {t.category}
                    </span>

                    <button
                      onClick={() => onDeleteTransaction(t.id)}
                      className="p-2 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg border border-transparent hover:border-rose-500/15 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-medium font-mono"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Ledger Pagination metrics metadata */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4 border-t border-zinc-900/60 pt-4 text-xs text-zinc-500 font-mono">
            <span>
              Showing {filteredAndSortedTransactions.length} of {transactions.length} total entries
            </span>
            <span>Raghav Malhotra Finance Dashboard • Dynamic Engine active</span>
          </div>
        </>
      )}
    </div>
  );
};
