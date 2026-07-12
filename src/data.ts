/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Transaction, CategoryConfig, CategoryBudget } from './types';

export const AVAILABLE_CURRENCIES = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
];

export const CATEGORIES: CategoryConfig[] = [
  // Income categories
  { name: 'Salary', type: 'income', color: '#10b981', iconName: 'Briefcase' },
  { name: 'Freelance & Side Hustles', type: 'income', color: '#34d399', iconName: 'Sparkles' },
  { name: 'Gifts & Grants', type: 'income', color: '#6ee7b7', iconName: 'Gift' },
  { name: 'Other Income', type: 'income', color: '#a7f3d0', iconName: 'PlusCircle' },

  // Investment categories (sleek purple/indigo)
  { name: 'Mutual Funds & Equity', type: 'investment', color: '#818cf8', iconName: 'TrendingUp' },
  { name: 'Crypto & Assets', type: 'investment', color: '#6366f1', iconName: 'Coins' },
  { name: 'Real Estate & Land', type: 'investment', color: '#4f46e5', iconName: 'Home' },
  { name: 'Emergency Deposits', type: 'investment', color: '#3f51b5', iconName: 'ShieldCheck' },

  // Expense categories (Neon crimson/coral)
  { name: 'Food & Dining', type: 'expense', color: '#f87171', iconName: 'Utensils' },
  { name: 'Equipment & Tech', type: 'expense', color: '#ef4444', iconName: 'Laptop' },
  { name: 'Entertainment & Subscriptions', type: 'expense', color: '#f43f5e', iconName: 'Tv' },
  { name: 'Rent & Living Expenses', type: 'expense', color: '#fda4af', iconName: 'Building' },
  { name: 'Transport & Fuel', type: 'expense', color: '#fb7185', iconName: 'Car' },
  { name: 'Shopping & Apparel', type: 'expense', color: '#f472b6', iconName: 'ShoppingBag' },
  { name: 'Healthcare & Wellness', type: 'expense', color: '#ec4899', iconName: 'HeartPulse' },
  { name: 'Miscellaneous Expenses', type: 'expense', color: '#e11d48', iconName: 'HelpCircle' },
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 't-1',
    title: 'Monthly Tech Salary',
    amount: 145000,
    type: 'income',
    category: 'Salary',
    date: '2026-07-01',
    notes: 'Direct deposit from main company employer Raghav Malhotra Finance'
  },
  {
    id: 't-2',
    title: 'Nifty Index Fund Investment',
    amount: 35000,
    type: 'investment',
    category: 'Mutual Funds & Equity',
    date: '2026-07-02',
    notes: 'Automated SIP monthly allocation'
  },
  {
    id: 't-3',
    title: 'Freelance UI/UX Designing Portfolio',
    amount: 42000,
    type: 'income',
    category: 'Freelance & Side Hustles',
    date: '2026-07-04',
    notes: 'Payment for startup web design project'
  },
  {
    id: 't-4',
    title: 'Vercel Pro Subscription',
    amount: 1680,
    type: 'expense',
    category: 'Entertainment & Subscriptions',
    date: '2026-07-05',
    notes: 'Monthly billing for host hosting services'
  },
  {
    id: 't-5',
    title: 'Premium Ergonomic Keyboard & Mice',
    amount: 14999,
    type: 'expense',
    category: 'Equipment & Tech',
    date: '2026-07-06',
    notes: 'Keychron Q1 Max mechanical keyboard'
  },
  {
    id: 't-6',
    title: 'Gourmet Dinner with Clients',
    amount: 6450,
    type: 'expense',
    category: 'Food & Dining',
    date: '2026-07-08',
    notes: 'Celebration dinner at fine dining restaurant'
  },
  {
    id: 't-7',
    title: 'Bitcoin Recurring Purchase',
    amount: 10000,
    type: 'investment',
    category: 'Crypto & Assets',
    date: '2026-07-09',
    notes: 'Weekly auto DCA asset purchase'
  },
  {
    id: 't-8',
    title: 'Home Broadband & Electricity Bills',
    amount: 4500,
    type: 'expense',
    category: 'Rent & Living Expenses',
    date: '2026-07-10',
    notes: 'High speed fiber and smart grid charges'
  }
];

export const INITIAL_BUDGETS: CategoryBudget[] = [
  { category: 'Food & Dining', limit: 20000 },
  { category: 'Equipment & Tech', limit: 30000 },
  { category: 'Entertainment & Subscriptions', limit: 10000 },
  { category: 'Rent & Living Expenses', limit: 15000 },
  { category: 'Transport & Fuel', limit: 8000 },
  { category: 'Shopping & Apparel', limit: 15000 },
  { category: 'Healthcare & Wellness', limit: 5000 },
  { category: 'Miscellaneous Expenses', limit: 5000 },
];
