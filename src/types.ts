/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type TransactionType = 'income' | 'expense' | 'investment';

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string;
  notes?: string;
}

export interface CategoryConfig {
  name: string;
  type: TransactionType;
  color: string; // Tailwind class color or hex
  iconName: string; // Lucide icon identifier
}

export interface CategoryBudget {
  category: string;
  limit: number;
}
