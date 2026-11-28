// Adding up: every total on every page comes from here, computed from the same entries,
// so the overview, the entries page, the budgets and the year view can never disagree.

import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, MONTH_NAMES, YEAR } from './data.js';

export function formatMoney(amount) {
  const sign = amount < 0 ? '−' : '';
  const abs = Math.abs(Math.round(amount));
  return `${sign}$${abs.toLocaleString('en-US')}`;
}

export function formatSigned(amount) {
  if (amount > 0) return `+${formatMoney(amount)}`;
  if (amount < 0) return formatMoney(amount);
  return formatMoney(0);
}

export function monthOf(entry) {
  return Number(entry.date.slice(5, 7)) - 1;
}

export function entriesInMonth(entries, month) {
  return entries.filter((e) => monthOf(e) === month);
}

function sumWhere(entries, test) {
  return entries.reduce((total, e) => (test(e) ? total + e.amount : total), 0);
}

// One month, whole: income, expenses, what is left, and the split both ways.
export function monthFigures(entries, month) {
  const mine = entriesInMonth(entries, month);
  const income = sumWhere(mine, (e) => e.type === 'income');
  const expenses = sumWhere(mine, (e) => e.type === 'expense');
  const byCategory = {};
  for (const c of EXPENSE_CATEGORIES) byCategory[c.id] = sumWhere(mine, (e) => e.category === c.id);
  const incomeBySource = INCOME_CATEGORIES.map((c) => ({
    category: c,
    amount: sumWhere(mine, (e) => e.category === c.id),
  }));
  return {
    month,
    name: MONTH_NAMES[month],
    income,
    expenses,
    saved: income - expenses,
    savingsRate: income > 0 ? (income - expenses) / income : 0,
    byCategory,
    incomeBySource,
    entries: mine,
  };
}

// The whole year, month by month, plus the annual totals.
export function yearFigures(entries) {
  const months = [];
  for (let m = 0; m < 12; m += 1) months.push(monthFigures(entries, m));
  const income = months.reduce((t, f) => t + f.income, 0);
  const expenses = months.reduce((t, f) => t + f.expenses, 0);
  const byCategory = {};
  for (const c of EXPENSE_CATEGORIES) {
    byCategory[c.id] = months.reduce((t, f) => t + f.byCategory[c.id], 0);
  }
  const incomeBySource = INCOME_CATEGORIES.map((c) => ({
    category: c,
    amount: months.reduce((t, f) => t + f.incomeBySource.find((s) => s.category.id === c.id).amount, 0),
  }));
  return {
    year: YEAR,
    months,
    income,
    expenses,
    saved: income - expenses,
    savingsRate: income > 0 ? (income - expenses) / income : 0,
    byCategory,
    incomeBySource,
  };
}

// Spending per expense category for a set of figures, biggest first, for charts and legends.
export function spendingBreakdown(figures) {
  return EXPENSE_CATEGORIES
    .map((category) => ({ category, amount: figures.byCategory[category.id] || 0 }))
    .filter((row) => row.amount > 0)
    .sort((a, b) => b.amount - a.amount);
}
