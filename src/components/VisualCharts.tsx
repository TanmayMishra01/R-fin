/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Transaction, CategoryBudget, CategoryConfig } from '../types';
import { CATEGORIES } from '../data';
import { CategoryIcon } from './CategoryIcon';
import { TrendingUp, AlertTriangle, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface VisualChartsProps {
  transactions: Transaction[];
  budgets: CategoryBudget[];
  currencySymbol: string;
  onUpdateBudget: (category: string, newLimit: number) => void;
}

export const VisualCharts: React.FC<VisualChartsProps> = ({
  transactions,
  budgets,
  currencySymbol,
  onUpdateBudget,
}) => {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [editingBudgetCategory, setEditingBudgetCategory] = useState<string | null>(null);
  const [tempBudgetVal, setTempBudgetVal] = useState<string>('');

  // 1. Calculate category expenditures for expenses
  const expenseTransactions = useMemo(() => {
    return transactions.filter((t) => t.type === 'expense');
  }, [transactions]);

  const totalExpenses = useMemo(() => {
    return expenseTransactions.reduce((sum, t) => sum + t.amount, 0);
  }, [expenseTransactions]);

  const categoryBreakdown = useMemo(() => {
    const breakdown: Record<string, { amount: number; color: string; count: number; config: CategoryConfig }> = {};

    // Get only expense categories
    CATEGORIES.filter((c) => c.type === 'expense').forEach((cat) => {
      breakdown[cat.name] = {
        amount: 0,
        color: cat.color,
        count: 0,
        config: cat,
      };
    });

    expenseTransactions.forEach((t) => {
      if (breakdown[t.category]) {
        breakdown[t.category].amount += t.amount;
        breakdown[t.category].count += 1;
      } else {
        // Fallback for custom or unmatched categories
        const matchedConfig = CATEGORIES.find((c) => c.name === t.category) || {
          name: t.category,
          type: 'expense' as const,
          color: '#e11d48',
          iconName: 'HelpCircle',
        };
        breakdown[t.category] = {
          amount: t.amount,
          color: matchedConfig.color,
          count: 1,
          config: matchedConfig,
        };
      }
    });

    // Convert to array and filter out zero-amount categories unless they have a budget
    return Object.entries(breakdown)
      .map(([name, data]) => ({
        name,
        ...data,
        percentage: totalExpenses > 0 ? (data.amount / totalExpenses) * 100 : 0,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [expenseTransactions, totalExpenses]);

  // 2. SVG Donut Path calculations
  const donutPaths = useMemo(() => {
    let accumulatedAngle = 0;
    const activeBreakdown = categoryBreakdown.filter((item) => item.amount > 0);

    if (activeBreakdown.length === 0) return [];

    return activeBreakdown.map((item) => {
      const percentage = item.percentage;
      const angle = (percentage / 100) * 360;
      const startAngle = accumulatedAngle;
      const endAngle = accumulatedAngle + angle;
      accumulatedAngle = endAngle;

      // Convert polar coordinates to Cartesian for SVG drawing
      const radius = 65;
      const center = 85;

      const polarToCartesian = (centerX: number, centerY: number, rad: number, angleInDegrees: number) => {
        const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
        return {
          x: centerX + rad * Math.cos(angleInRadians),
          y: centerY + rad * Math.sin(angleInRadians),
        };
      };

      const start = polarToCartesian(center, center, radius, startAngle);
      const end = polarToCartesian(center, center, radius, endAngle);

      const largeArcFlag = angle <= 180 ? '0' : '1';

      // Path command for arc
      const pathData = [
        `M ${start.x} ${start.y}`,
        `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`,
      ].join(' ');

      return {
        name: item.name,
        color: item.color,
        amount: item.amount,
        percentage: item.percentage,
        pathData,
      };
    });
  }, [categoryBreakdown]);

  // 3. Historical Cash Flow Sparkline computation
  // Sorts last 10 days of cash flow activities
  const cashFlowTimeline = useMemo(() => {
    const datesMap: Record<string, { income: number; expense: number; investment: number }> = {};

    transactions.forEach((t) => {
      const dateStr = t.date;
      if (!datesMap[dateStr]) {
        datesMap[dateStr] = { income: 0, expense: 0, investment: 0 };
      }
      datesMap[dateStr][t.type] += t.amount;
    });

    const sortedDates = Object.keys(datesMap).sort();
    const lastDates = sortedDates.slice(-10); // Display up to last 10 transaction dates

    return lastDates.map((date) => ({
      date,
      ...datesMap[date],
    }));
  }, [transactions]);

  // SVG Coordinates calculation for Cash Flow Chart
  const lineChartData = useMemo(() => {
    if (cashFlowTimeline.length === 0) return { incomePath: '', expensePath: '', points: [] };

    const width = 500;
    const height = 180;
    const padding = 25;

    // Find max value for scaling
    const maxVal = Math.max(
      ...cashFlowTimeline.flatMap((d) => [d.income, d.expense]),
      1000 // Minimum scaling baseline
    );

    const xStep = (width - padding * 2) / Math.max(cashFlowTimeline.length - 1, 1);

    const getX = (index: number) => padding + index * xStep;
    const getY = (value: number) => height - padding - (value / maxVal) * (height - padding * 2);

    let incomePathCommands: string[] = [];
    let expensePathCommands: string[] = [];
    let incomeAreaCommands: string[] = [];
    let expenseAreaCommands: string[] = [];

    cashFlowTimeline.forEach((data, idx) => {
      const x = getX(idx);
      const yIncome = getY(data.income);
      const yExpense = getY(data.expense);

      if (idx === 0) {
        incomePathCommands.push(`M ${x} ${yIncome}`);
        expensePathCommands.push(`M ${x} ${yExpense}`);
        incomeAreaCommands.push(`M ${x} ${height - padding} L ${x} ${yIncome}`);
        expenseAreaCommands.push(`M ${x} ${height - padding} L ${x} ${yExpense}`);
      } else {
        incomePathCommands.push(`L ${x} ${yIncome}`);
        expensePathCommands.push(`L ${x} ${yExpense}`);
        incomeAreaCommands.push(`L ${x} ${yIncome}`);
        expenseAreaCommands.push(`L ${x} ${yExpense}`);
      }

      if (idx === cashFlowTimeline.length - 1) {
        incomeAreaCommands.push(`L ${x} ${height - padding} Z`);
        expenseAreaCommands.push(`L ${x} ${height - padding} Z`);
      }
    });

    return {
      incomePath: incomePathCommands.join(' '),
      expensePath: expensePathCommands.join(' '),
      incomeArea: incomeAreaCommands.join(' '),
      expenseArea: expenseAreaCommands.join(' '),
      points: cashFlowTimeline.map((data, idx) => ({
        x: getX(idx),
        yIncome: getY(data.income),
        yExpense: getY(data.expense),
        date: data.date,
        income: data.income,
        expense: data.expense,
      })),
      height,
      width,
      padding,
    };
  }, [cashFlowTimeline]);

  const formatCurrency = (val: number) => {
    return `${currencySymbol}${val.toLocaleString('en-IN', {
      maximumFractionDigits: 0,
    })}`;
  };

  const handleEditBudgetClick = (category: string, currentLimit: number) => {
    setEditingBudgetCategory(category);
    setTempBudgetVal(currentLimit.toString());
  };

  const handleSaveBudget = (category: string) => {
    const val = parseFloat(tempBudgetVal);
    if (!isNaN(val) && val >= 0) {
      onUpdateBudget(category, val);
      setEditingBudgetCategory(null);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
      {/* 1. Category Expense Breakdown Pie/Donut Visualizer */}
      <div className="lg:col-span-5 p-6 rounded-2xl border border-zinc-800/60 bg-zinc-950/40 backdrop-blur-md flex flex-col justify-between">
        <div>
          <h3 className="text-zinc-100 font-bold text-lg mb-1 tracking-tight">Category Distribution</h3>
          <p className="text-zinc-500 text-xs mb-6 font-mono tracking-wider uppercase">Consumed Expense Breakdown</p>
        </div>

        {donutPaths.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <CheckCircle2 className="w-12 h-12 text-zinc-700 mb-3 stroke-1" />
            <span className="text-zinc-400 font-medium">No Consumable Expenses Logged</span>
            <span className="text-zinc-600 text-xs mt-1 max-w-xs">
              Add a purchase or bill transaction using the panel above to populate the distribution graph.
            </span>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-center justify-center gap-8">
            {/* The SVG Donut */}
            <div className="relative w-44 h-44 shrink-0 flex items-center justify-center">
              <svg className="w-44 h-44 transform rotate-0" viewBox="0 0 170 170">
                {donutPaths.map((slice, index) => {
                  const isActive = activeCategory === slice.name;
                  return (
                    <path
                      key={index}
                      d={slice.pathData}
                      fill="none"
                      stroke={slice.color}
                      strokeWidth={isActive ? '15' : '10'}
                      className="transition-all duration-300 cursor-pointer hover:stroke-[16px]"
                      onMouseEnter={() => setActiveCategory(slice.name)}
                      onMouseLeave={() => setActiveCategory(null)}
                      style={{
                        filter: isActive ? `drop-shadow(0 0 6px ${slice.color}80)` : 'none',
                      }}
                    />
                  );
                })}
              </svg>

              {/* Center Details */}
              <div className="absolute flex flex-col items-center justify-center text-center max-w-[110px]">
                {activeCategory ? (
                  <>
                    <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase truncate max-w-[100px]">
                      {activeCategory}
                    </span>
                    <span className="text-sm font-extrabold text-zinc-100 truncate max-w-[110px] mt-0.5">
                      {formatCurrency(
                        categoryBreakdown.find((c) => c.name === activeCategory)?.amount || 0
                      )}
                    </span>
                    <span className="text-[10px] text-zinc-400 font-mono mt-0.5">
                      {Math.round(
                        categoryBreakdown.find((c) => c.name === activeCategory)?.percentage || 0
                      )}
                      %
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase">
                      Total Cost
                    </span>
                    <span className="text-lg font-extrabold text-zinc-100 truncate max-w-[110px]">
                      {formatCurrency(totalExpenses)}
                    </span>
                    <span className="text-[9px] text-zinc-600 font-mono mt-0.5">
                      All Expense Items
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* List Legend */}
            <div className="flex flex-col gap-2.5 w-full max-h-56 overflow-y-auto pr-1">
              {categoryBreakdown
                .filter((item) => item.amount > 0)
                .map((item, idx) => (
                  <div
                    key={idx}
                    className={`flex items-center justify-between p-1.5 rounded-lg border border-transparent transition-all cursor-pointer ${
                      activeCategory === item.name
                        ? 'bg-zinc-900 border-zinc-800'
                        : 'hover:bg-zinc-900/50'
                    }`}
                    onMouseEnter={() => setActiveCategory(item.name)}
                    onMouseLeave={() => setActiveCategory(null)}
                  >
                    <div className="flex items-center gap-2 truncate max-w-[160px]">
                      <div
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      ></div>
                      <span className="text-xs text-zinc-300 font-medium truncate">{item.name}</span>
                    </div>
                    <span className="text-xs font-semibold text-zinc-100 font-mono">
                      {formatCurrency(item.amount)}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* 2. Interactive Historical Cash Flow Area Chart */}
      <div className="lg:col-span-7 p-6 rounded-2xl border border-zinc-800/60 bg-zinc-950/40 backdrop-blur-md flex flex-col justify-between">
        <div>
          <h3 className="text-zinc-100 font-bold text-lg mb-1 tracking-tight">Financial Timeline</h3>
          <p className="text-zinc-500 text-xs mb-6 font-mono tracking-wider uppercase">Daily Flux: Receipts vs Expenses</p>
        </div>

        {cashFlowTimeline.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center h-full">
            <TrendingUp className="w-12 h-12 text-zinc-700 mb-3 stroke-1" />
            <span className="text-zinc-400 font-medium">No Cash Flow History</span>
            <span className="text-zinc-600 text-xs mt-1 max-w-sm">
              Timeline tracks up to the last 10 days of activities. Log transactions to construct a visual representation.
            </span>
          </div>
        ) : (
          <div className="w-full">
            {/* SVG Area Line Chart */}
            <div className="relative w-full overflow-hidden">
              <svg
                viewBox={`0 0 ${lineChartData.width} ${lineChartData.height}`}
                className="w-full h-auto drop-shadow-xl"
              >
                <defs>
                  {/* Gradients */}
                  <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                  </linearGradient>
                  <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Grid Lines */}
                <line
                  x1={lineChartData.padding}
                  y1={lineChartData.padding}
                  x2={lineChartData.width - lineChartData.padding}
                  y2={lineChartData.padding}
                  className="stroke-zinc-800/30"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <line
                  x1={lineChartData.padding}
                  y1={lineChartData.height / 2}
                  x2={lineChartData.width - lineChartData.padding}
                  y2={lineChartData.height / 2}
                  className="stroke-zinc-800/30"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <line
                  x1={lineChartData.padding}
                  y1={lineChartData.height - lineChartData.padding}
                  x2={lineChartData.width - lineChartData.padding}
                  y2={lineChartData.height - lineChartData.padding}
                  className="stroke-zinc-800"
                  strokeWidth="1"
                />

                {/* Areas */}
                <path d={lineChartData.incomeArea} fill="url(#incomeGrad)" />
                <path d={lineChartData.expenseArea} fill="url(#expenseGrad)" />

                {/* Lines */}
                <path
                  d={lineChartData.incomePath}
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d={lineChartData.expensePath}
                  fill="none"
                  stroke="#f43f5e"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />

                {/* Points on Hover */}
                {lineChartData.points.map((pt, idx) => (
                  <g key={idx} className="group cursor-pointer">
                    {/* Income Point hover circle */}
                    <circle
                      cx={pt.x}
                      cy={pt.yIncome}
                      r="4"
                      className="fill-zinc-950 stroke-emerald-400 group-hover:r-6 group-hover:stroke-2 transition-all duration-150"
                    />
                    {/* Expense Point hover circle */}
                    <circle
                      cx={pt.x}
                      cy={pt.yExpense}
                      r="4"
                      className="fill-zinc-950 stroke-rose-400 group-hover:r-6 group-hover:stroke-2 transition-all duration-150"
                    />

                    {/* Simple SVG Tooltip trigger labels for date axis */}
                    <text
                      x={pt.x}
                      y={lineChartData.height - 8}
                      className="fill-zinc-500 text-[9px] font-mono font-medium text-center"
                      textAnchor="middle"
                    >
                      {pt.date.split('-').slice(1).join('/')}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            {/* Legend indicators */}
            <div className="flex items-center justify-end gap-6 mt-4 border-t border-zinc-900/60 pt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-0.5 rounded bg-emerald-500 shadow-[0_0_8px_#10b981]"></div>
                <span className="text-zinc-400 text-xs font-mono">Income Fluctuations</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-0.5 rounded bg-rose-500 shadow-[0_0_8px_#f43f5e]"></div>
                <span className="text-zinc-400 text-xs font-mono">Consumable Spikes</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. Budget Targets Bento-Grid Segment */}
      <div className="lg:col-span-12 p-6 rounded-2xl border border-zinc-800/60 bg-zinc-950/40 backdrop-blur-md">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-zinc-100 font-bold text-lg mb-1 tracking-tight">Active Budget Allocation</h3>
            <p className="text-zinc-500 text-xs font-mono tracking-wider uppercase">Expenditure Limits Per Category</p>
          </div>
          <div className="text-zinc-400 text-xs font-mono bg-zinc-900 px-3 py-1.5 rounded-lg border border-zinc-800">
            Click on any budget limit value to refine/adjust targets
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {budgets.map((b) => {
            const actualExpenseItem = categoryBreakdown.find((cb) => cb.name === b.category);
            const actualSpend = actualExpenseItem ? actualExpenseItem.amount : 0;
            const exhaustionPercentage = b.limit > 0 ? (actualSpend / b.limit) * 100 : 0;
            const isExceeded = actualSpend > b.limit;
            const isNearLimit = actualSpend >= b.limit * 0.8 && actualSpend <= b.limit;

            const config = CATEGORIES.find((c) => c.name === b.category) || {
              name: b.category,
              type: 'expense',
              color: '#f87171',
              iconName: 'HelpCircle',
            };

            return (
              <div
                key={b.category}
                className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/30 flex flex-col justify-between hover:border-zinc-700/60 transition-all duration-200 group"
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2.5 truncate max-w-[160px]">
                    <div
                      className="p-2 rounded-lg shrink-0"
                      style={{ backgroundColor: `${config.color}15`, color: config.color }}
                    >
                      <CategoryIcon name={config.iconName} className="w-4.5 h-4.5" />
                    </div>
                    <span className="text-sm font-semibold text-zinc-200 truncate">{b.category}</span>
                  </div>

                  {isExceeded ? (
                    <div className="flex items-center gap-1 text-rose-400 font-bold text-[10px] bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded-full uppercase tracking-wider font-mono shrink-0">
                      <AlertTriangle className="w-3 h-3" /> Exceeded
                    </div>
                  ) : isNearLimit ? (
                    <div className="flex items-center gap-1 text-amber-400 font-semibold text-[10px] bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full uppercase tracking-wider font-mono shrink-0">
                      <AlertTriangle className="w-3 h-3" /> Alert 80%
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 text-emerald-400 font-semibold text-[10px] bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full uppercase tracking-wider font-mono shrink-0">
                      <ShieldCheck className="w-3 h-3" /> Secure
                    </div>
                  )}
                </div>

                <div className="mb-4">
                  <div className="flex items-baseline justify-between mb-1.5 font-mono">
                    <span className="text-xs text-zinc-400">Spent: {formatCurrency(actualSpend)}</span>
                    <span className="text-xs text-zinc-500">
                      of{' '}
                      {editingBudgetCategory === b.category ? (
                        <span className="inline-flex items-center gap-1">
                          <input
                            type="number"
                            value={tempBudgetVal}
                            onChange={(e) => setTempBudgetVal(e.target.value)}
                            className="w-16 bg-zinc-850 text-zinc-100 border border-zinc-700 rounded px-1 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveBudget(b.category);
                              if (e.key === 'Escape') setEditingBudgetCategory(null);
                            }}
                          />
                          <button
                            onClick={() => handleSaveBudget(b.category)}
                            className="text-[10px] bg-emerald-600 hover:bg-emerald-500 text-white rounded px-1 py-0.5"
                          >
                            Set
                          </button>
                        </span>
                      ) : (
                        <span
                          onClick={() => handleEditBudgetClick(b.category, b.limit)}
                          className="text-zinc-300 font-semibold hover:text-indigo-400 hover:underline cursor-pointer transition-all"
                        >
                          {formatCurrency(b.limit)}
                        </span>
                      )}
                    </span>
                  </div>

                  {/* Progress Indicator */}
                  <div className="w-full bg-zinc-800 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isExceeded
                          ? 'bg-rose-500 shadow-[0_0_8px_#ef4444]'
                          : isNearLimit
                          ? 'bg-amber-400'
                          : 'bg-indigo-500'
                      }`}
                      style={{ width: `${Math.min(exhaustionPercentage, 100)}%` }}
                    ></div>
                  </div>
                </div>

                <div className="flex justify-between items-center text-[10px] text-zinc-500 font-mono">
                  <span>Usage Index</span>
                  <span>{Math.round(exhaustionPercentage)}% Exhausted</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
