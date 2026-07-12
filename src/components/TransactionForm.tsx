/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { TransactionType, Transaction } from '../types';
import { CATEGORIES } from '../data';
import { PlusCircle, Info, Sparkles, Check } from 'lucide-react';

interface TransactionFormProps {
  onAddTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  currencySymbol: string;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({ onAddTransaction, currencySymbol }) => {
  const [type, setType] = useState<TransactionType>('expense');
  const [category, setCategory] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [date, setDate] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  const [formError, setFormError] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<boolean>(false);

  // Filter categories based on transaction type selection
  const filteredCategories = CATEGORIES.filter((c) => c.type === type);

  // Set default category when type changes
  useEffect(() => {
    if (filteredCategories.length > 0) {
      setCategory(filteredCategories[0].name);
    }
  }, [type]);

  // Set today's date on initialization
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    setDate(today);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      setFormError('Please enter a descriptive transaction title.');
      return;
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setFormError('Amount must be a positive number greater than zero.');
      return;
    }

    if (!date) {
      setFormError('Please select a valid transaction date.');
      return;
    }

    // Success - add
    onAddTransaction({
      title: title.trim(),
      amount: parsedAmount,
      type,
      category,
      date,
      notes: notes.trim() || undefined,
    });

    // Reset inputs except type and date
    setTitle('');
    setAmount('');
    setNotes('');
    setFormError('');

    setSuccessMsg(true);
    setTimeout(() => setSuccessMsg(false), 2500);
  };

  // Preset templates for quick testing / common transactions
  const PRESET_TEMPLATES = [
    { title: 'Starbucks Specialty Coffee', amount: '350', type: 'expense' as const, category: 'Food & Dining' },
    { title: 'Amazon AWS Cloud Server', amount: '2200', type: 'expense' as const, category: 'Equipment & Tech' },
    { title: 'Dribbble Pro Portfolio', amount: '1200', type: 'expense' as const, category: 'Entertainment & Subscriptions' },
    { title: 'Client UX Designing Payment', amount: '35000', type: 'income' as const, category: 'Freelance & Side Hustles' },
    { title: 'SIP Investment Mutual Fund', amount: '15000', type: 'investment' as const, category: 'Mutual Funds & Equity' },
  ];

  const applyPreset = (p: typeof PRESET_TEMPLATES[0]) => {
    setType(p.type);
    setTitle(p.title);
    setAmount(p.amount);
    setCategory(p.category);
    setFormError('');
  };

  return (
    <div className="p-6 rounded-2xl border border-zinc-800/60 bg-zinc-950/40 backdrop-blur-md flex flex-col justify-between h-full">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-col mb-2">
          <h3 className="text-zinc-100 font-bold text-lg tracking-tight">Record Financial Activity</h3>
          <p className="text-zinc-500 text-xs font-mono tracking-wider uppercase">Log Cash Inflows, Outflows or Investments</p>
        </div>

        {/* Transaction Type Buttons */}
        <div className="grid grid-cols-3 gap-2">
          {(['expense', 'income', 'investment'] as TransactionType[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`py-2 px-3 rounded-xl font-semibold text-xs transition-all duration-200 capitalize tracking-wider border cursor-pointer ${
                type === t
                  ? t === 'income'
                    ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.15)]'
                    : t === 'expense'
                    ? 'bg-rose-500/10 border-rose-500 text-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.15)]'
                    : 'bg-purple-500/10 border-purple-500 text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.15)]'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Title Input */}
        <div className="flex flex-col space-y-1.5">
          <label className="text-xs text-zinc-400 font-mono tracking-wide">Transaction Title</label>
          <input
            type="text"
            placeholder="e.g. Mechanical Keyboard, Freelance Project"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-zinc-900/80 text-zinc-100 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all placeholder:text-zinc-600"
          />
        </div>

        {/* Amount and Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col space-y-1.5">
            <label className="text-xs text-zinc-400 font-mono tracking-wide">Amount ({currencySymbol})</label>
            <div className="relative flex items-center">
              <span className="absolute left-4 text-zinc-500 font-medium text-sm font-mono">{currencySymbol}</span>
              <input
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-zinc-900/80 text-zinc-100 border border-zinc-800 rounded-xl pl-8 pr-4 py-2.5 text-sm font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all placeholder:text-zinc-600"
              />
            </div>
          </div>

          <div className="flex flex-col space-y-1.5">
            <label className="text-xs text-zinc-400 font-mono tracking-wide">Transaction Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-zinc-900/80 text-zinc-100 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all [color-scheme:dark]"
            />
          </div>
        </div>

        {/* Category Selector */}
        <div className="flex flex-col space-y-1.5">
          <label className="text-xs text-zinc-400 font-mono tracking-wide">Classification Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full bg-zinc-900/80 text-zinc-100 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all cursor-pointer"
          >
            {filteredCategories.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Notes (Optional) */}
        <div className="flex flex-col space-y-1.5">
          <label className="text-xs text-zinc-400 font-mono tracking-wide">Supplementary Notes (Optional)</label>
          <textarea
            placeholder="Add relevant reference details, transfer reference codes, etc."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            className="w-full bg-zinc-900/80 text-zinc-100 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all placeholder:text-zinc-600 resize-none"
          />
        </div>

        {/* Error / Success Feedback banner */}
        {formError && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-mono">
            <Info className="w-4 h-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        {successMsg && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono">
            <Check className="w-4 h-4 shrink-0" />
            <span>Transaction recorded and integrated successfully!</span>
          </div>
        )}

        <button
          type="submit"
          className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-indigo-600 hover:bg-indigo-500 text-white shadow-[0_4px_20px_rgba(79,70,229,0.3)] transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer border border-indigo-500/40"
        >
          <PlusCircle className="w-4.5 h-4.5" /> Integrate Transaction
        </button>
      </form>

      {/* Preset Fast Selection templates */}
      <div className="mt-6 pt-5 border-t border-zinc-900/60">
        <span className="flex items-center gap-1 text-xs font-bold text-zinc-400 font-mono tracking-wide mb-3 uppercase">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> Swift Preset Triggers
        </span>
        <div className="flex flex-wrap gap-2">
          {PRESET_TEMPLATES.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => applyPreset(preset)}
              className="text-[10px] py-1 px-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 border border-zinc-800/80 hover:border-zinc-700 transition-all cursor-pointer font-mono truncate max-w-[170px]"
            >
              {preset.title.split(' ')[0]} ({currencySymbol}
              {preset.amount})
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
