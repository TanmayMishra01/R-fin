/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Transaction } from '../types';
import { ArrowUpRight, ArrowDownRight, Wallet, LineChart, Percent } from 'lucide-react';

interface DashboardStatsProps {
  transactions: Transaction[];
  currencySymbol: string;
}

export const DashboardStats: React.FC<DashboardStatsProps> = ({ transactions, currencySymbol }) => {
  // Calculations
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalInvestments = transactions
    .filter((t) => t.type === 'investment')
    .reduce((sum, t) => sum + t.amount, 0);

  // Liquid Balance = Income - Expenses - Investments
  const liquidBalance = totalIncome - totalExpenses - totalInvestments;

  // Net Worth (Total Assets Managed) = Liquid Balance + Investments = Income - Expenses
  const netWorth = totalIncome - totalExpenses;

  // Savings / Investment Rate = (Income - Expenses) / Income
  const savingsRate = totalIncome > 0 ? Math.round(((totalIncome - totalExpenses) / totalIncome) * 100) : 0;

  const formatCurrency = (val: number) => {
    return `${currencySymbol}${val.toLocaleString('en-IN', {
      maximumFractionDigits: 0,
    })}`;
  };

  const cards = [
    {
      title: 'Net Value Accumulation',
      value: formatCurrency(netWorth),
      subtext: `Liquid: ${formatCurrency(liquidBalance)}`,
      icon: Wallet,
      colorClass: 'text-indigo-400',
      bgClass: 'bg-indigo-500/10 border-indigo-500/20',
      glowClass: 'shadow-[0_0_20px_rgba(99,102,241,0.15)]',
    },
    {
      title: 'Total Monthly Income',
      value: formatCurrency(totalIncome),
      subtext: `${transactions.filter((t) => t.type === 'income').length} sources logged`,
      icon: ArrowUpRight,
      colorClass: 'text-emerald-400',
      bgClass: 'bg-emerald-500/10 border-emerald-500/20',
      glowClass: 'shadow-[0_0_20px_rgba(16,185,129,0.15)]',
    },
    {
      title: 'Total Monthly Expenses',
      value: formatCurrency(totalExpenses),
      subtext: `${transactions.filter((t) => t.type === 'expense').length} bills logged`,
      icon: ArrowDownRight,
      colorClass: 'text-rose-400',
      bgClass: 'bg-rose-500/10 border-rose-500/20',
      glowClass: 'shadow-[0_0_20px_rgba(244,63,94,0.15)]',
    },
    {
      title: 'Wealth Building SIPs',
      value: formatCurrency(totalInvestments),
      subtext: `${transactions.filter((t) => t.type === 'investment').length} portfolios active`,
      icon: LineChart,
      colorClass: 'text-purple-400',
      bgClass: 'bg-purple-500/10 border-purple-500/20',
      glowClass: 'shadow-[0_0_20px_rgba(168,85,247,0.15)]',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
      {cards.map((card, idx) => {
        const IconComponent = card.icon;
        return (
          <div
            key={idx}
            className={`flex flex-col p-6 rounded-2xl border bg-zinc-900/60 backdrop-blur-md transition-all duration-300 hover:scale-[1.02] hover:border-zinc-700/60 ${card.bgClass} ${card.glowClass}`}
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-zinc-400 text-sm font-medium tracking-wide">
                {card.title}
              </span>
              <div className={`p-2.5 rounded-xl bg-zinc-800/80 ${card.colorClass}`}>
                <IconComponent className="w-5 h-5" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-3xl font-extrabold text-zinc-100 tracking-tight font-sans">
                {card.value}
              </span>
              <span className="text-zinc-500 text-xs mt-1 font-mono tracking-wider uppercase">
                {card.subtext}
              </span>
            </div>
          </div>
        );
      })}

      {/* Savings Rate Gauge Card */}
      <div className="md:col-span-2 lg:col-span-4 p-6 rounded-2xl border border-zinc-800/60 bg-zinc-950/60 backdrop-blur-md flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col max-w-lg">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 rounded-lg bg-zinc-800 text-emerald-400">
              <Percent className="w-4 h-4" />
            </div>
            <h3 className="text-zinc-200 font-semibold text-base">Monthly Capital Efficiency</h3>
          </div>
          <p className="text-zinc-400 text-sm leading-relaxed">
            Capital efficiency represents the proportion of income saved or routed to long-term wealth investments rather than spent on consumable liabilities. Raghav Malhotra Finance recommends maintaining a rate above 40% to achieve accelerated financial independence.
          </p>
        </div>

        <div className="flex items-center gap-6 w-full md:w-auto">
          {/* Circular SVG Gauge for capital efficiency */}
          <div className="relative flex items-center justify-center w-24 h-24 shrink-0 mx-auto">
            <svg className="w-24 h-24 transform -rotate-90">
              {/* Background track circle */}
              <circle
                cx="48"
                cy="48"
                r="38"
                className="stroke-zinc-800 fill-none"
                strokeWidth="8"
              />
              {/* Foreground animated progress circle */}
              <circle
                cx="48"
                cy="48"
                r="38"
                className="stroke-emerald-500 fill-none transition-all duration-1000 ease-out"
                strokeWidth="8"
                strokeDasharray={2 * Math.PI * 38}
                strokeDashoffset={2 * Math.PI * 38 * (1 - Math.min(Math.max(savingsRate, 0), 100) / 100)}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-xl font-extrabold text-zinc-100 font-sans leading-none">{savingsRate}%</span>
              <span className="text-[10px] text-zinc-500 font-mono tracking-widest uppercase mt-0.5">Efficiency</span>
            </div>
          </div>

          <div className="flex flex-col justify-center flex-1 md:flex-none font-mono">
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
              <span>Saved / Invested: {formatCurrency(totalIncome - totalExpenses)}</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-zinc-400 mt-1.5">
              <div className="w-3 h-3 rounded-full bg-zinc-800"></div>
              <span>Consumed: {formatCurrency(totalExpenses)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
