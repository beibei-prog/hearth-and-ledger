// The pages: overview, entries, budgets and the year, each rendered from the same figures.
// Every value is escaped before it goes into the page.

import {
  ALL_CATEGORIES, EXPENSE_CATEGORIES, HOUSEHOLD, MONTH_NAMES, YEAR, categoryById,
} from './data.js';
import { budgetBars, donutChart, donutLegend, yearStrip } from './charts.js';
import { formatMoney, formatSigned, spendingBreakdown } from './figures.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const pad = (n) => String(n).padStart(2, '0');

function monthNav(month) {
  return `<div class="month-nav">
  <button type="button" class="nav-btn" data-nav="-1" ${month === 0 ? 'disabled' : ''} aria-label="Previous month">&larr;</button>
  <h2>${MONTH_NAMES[month]} ${YEAR}</h2>
  <button type="button" class="nav-btn" data-nav="1" ${month === 11 ? 'disabled' : ''} aria-label="Next month">&rarr;</button>
</div>`;
}

function headlineCards(fig) {
  return `<section class="cards">
  <article class="card"><h3>Money in</h3><p class="big">${formatMoney(fig.income)}</p><p class="sub">two salaries, plus freelance</p></article>
  <article class="card"><h3>Money out</h3><p class="big">${formatMoney(fig.expenses)}</p><p class="sub">across ${EXPENSE_CATEGORIES.length} spending categories</p></article>
  <article class="card highlight"><h3>Money left over</h3><p class="big">${formatMoney(fig.saved)}</p><p class="sub">kept aside this month</p></article>
  <article class="card"><h3>Savings rate</h3><p class="big">${Math.round(fig.savingsRate * 100)}%</p><p class="sub">of income not spent</p></article>
</section>`;
}

function summaryTable(fig, year) {
  const yearBySource = new Map(year.incomeBySource.map((s) => [s.category.id, s.amount]));
  const rows = fig.incomeBySource
    .map(({ category, amount }) => `<tr><th scope="row"><i class="dot" style="background:${category.color}"></i>${esc(category.label)}</th><td>${formatMoney(amount)}</td><td>${formatMoney(yearBySource.get(category.id) || 0)}</td></tr>`)
    .join('');
  return `<table class="summary">
  <caption>${esc(fig.name)} at a glance</caption>
  <thead><tr><th scope="col"></th><th scope="col">${esc(fig.name)} ${YEAR}</th><th scope="col">Full year ${YEAR}</th></tr></thead>
  <tbody>
    ${rows}
    <tr class="subtotal"><th scope="row">Total income</th><td>${formatMoney(fig.income)}</td><td>${formatMoney(year.income)}</td></tr>
    <tr><th scope="row">Expenses</th><td>${formatMoney(fig.expenses)}</td><td>${formatMoney(year.expenses)}</td></tr>
    <tr><th scope="row">Saved</th><td>${formatMoney(fig.saved)}</td><td>${formatMoney(year.saved)}</td></tr>
  </tbody>
  <tfoot><tr><th scope="row">Totals — money in + money out</th><td>${formatMoney(fig.income + fig.expenses)}</td><td>${formatMoney(year.income + year.expenses)}</td></tr></tfoot>
</table>`;
}

function goalCard(year) {
  const pct = Math.min(100, Math.round((year.saved / HOUSEHOLD.goalTarget) * 100));
  return `<section class="goal">
  <div><h3>${esc(HOUSEHOLD.goalLabel)}</h3>
  <p>${formatMoney(year.saved)} of ${formatMoney(HOUSEHOLD.goalTarget)} saved in ${YEAR} — every month's money left over goes here.</p></div>
  <div class="goal-track"><span style="width:${pct}%"></span></div>
  <p class="goal-pct">${pct}% there</p>
</section>`;
}

export function overviewView(fig, year, budgets) {
  const budgetRows = EXPENSE_CATEGORIES.map((category) => ({
    category,
    spent: fig.byCategory[category.id] || 0,
    budget: budgets[category.id] || 0,
  }));
  const parts = spendingBreakdown(fig);
  return `${monthNav(fig.month)}
<p class="lede">The ${esc(HOUSEHOLD.name)} household budget — what came in, what went out, and what is left, for ${esc(fig.name)} ${YEAR}.</p>
${headlineCards(fig)}
<div class="panels">
  <section class="panel">
    <h3>Budget vs spending</h3>
    <p class="panel-sub">Each category against the limit set on the <a href="#/budgets">budgets page</a>.</p>
    ${budgetBars(budgetRows)}
  </section>
  <section class="panel">
    <h3>Where the money went</h3>
    <p class="panel-sub">Every dollar of ${esc(fig.name)} spending, by category.</p>
    <div class="donut-wrap">${donutChart(parts, fig.expenses)}${donutLegend(parts, fig.expenses)}</div>
  </section>
</div>
<section class="panel">
  <h3>Saved, month by month — ${YEAR}</h3>
  <p class="panel-sub">Money left over in each month of the year. The full table is on the <a href="#/year">year page</a>.</p>
  ${yearStrip(year.months)}
</section>
<section class="panel">
  ${summaryTable(fig, year)}
</section>
${goalCard(year)}`;
}

function entryRow(entry) {
  const category = categoryById(entry.category);
  const sign = entry.type === 'income' ? '+' : '−';
  return `<li class="entry">
  <span class="entry-date">${esc(entry.date.slice(5))}</span>
  <span class="entry-desc">${esc(entry.desc)}</span>
  <span class="entry-cat"><i class="dot" style="background:${category.color}"></i>${esc(category.label)}</span>
  <span class="entry-amount ${entry.type}">${sign}${formatMoney(entry.amount)}</span>
  <span class="entry-actions">
    <button type="button" data-edit="${esc(entry.id)}">Edit</button>
    <button type="button" data-delete="${esc(entry.id)}">Delete</button>
  </span>
</li>`;
}

function entryForm(state, fig) {
  const editing = state.editingId ? fig.entries.find((e) => e.id === state.editingId) : null;
  const value = (field, fallback) => (editing ? editing[field] : fallback);
  const options = ALL_CATEGORIES
    .map((c) => `<option value="${c.id}" ${value('category', 'groceries') === c.id ? 'selected' : ''}>${esc(c.label)}${c.id.startsWith('salary') || c.id === 'freelance' ? ' (income)' : ''}</option>`)
    .join('');
  return `<form id="entry-form" class="entry-form">
  <h3>${editing ? 'Edit entry' : 'Add an entry'}</h3>
  <label>Date <input type="date" name="date" required value="${esc(value('date', `${YEAR}-${pad(fig.month + 1)}-15`))}"></label>
  <label>Description <input type="text" name="desc" required maxlength="80" placeholder="What was it?" value="${esc(value('desc', ''))}"></label>
  <label>Category <select name="category">${options}</select></label>
  <label>Amount ($) <input type="number" name="amount" required min="1" step="1" placeholder="0" value="${esc(value('amount', ''))}"></label>
  <div class="form-actions">
    <button type="submit" class="primary">${editing ? 'Save changes' : 'Add entry'}</button>
    ${editing ? '<button type="button" id="cancel-edit">Cancel</button>' : ''}
  </div>
</form>`;
}

export function entriesView(state, fig) {
  const filter = state.filter;
  const shown = fig.entries.filter((e) => {
    if (filter === 'all') return true;
    if (filter === 'income') return e.type === 'income';
    if (filter === 'expense') return e.type === 'expense';
    return e.category === filter;
  });
  const filterOptions = [
    ['all', 'Everything'], ['income', 'Income only'], ['expense', 'Spending only'],
    ...ALL_CATEGORIES.map((c) => [c.id, c.label]),
  ]
    .map(([id, label]) => `<option value="${id}" ${filter === id ? 'selected' : ''}>${esc(label)}</option>`)
    .join('');
  const list = shown.length
    ? `<ul class="entries">${[...shown].reverse().map(entryRow).join('')}</ul>`
    : '<p class="empty">No entries match this filter for this month yet — add one with the form.</p>';
  return `${monthNav(fig.month)}
<p class="lede">Every payment in and out for ${esc(fig.name)} ${YEAR}: <strong>${formatMoney(fig.income)}</strong> in, <strong>${formatMoney(fig.expenses)}</strong> out, <strong>${formatMoney(fig.saved)}</strong> left over.</p>
<div class="entries-layout">
  <div>
    <label class="filter">Show <select id="filter-select">${filterOptions}</select></label>
    ${list}
  </div>
  ${entryForm(state, fig)}
</div>`;
}

export function budgetsView(fig, year, budgets) {
  const rows = EXPENSE_CATEGORIES
    .map((category) => {
      const spent = fig.byCategory[category.id] || 0;
      const budget = budgets[category.id] || 0;
      const over = spent > budget;
      const badge = over
        ? `<span class="badge over">${formatMoney(spent - budget)} over</span>`
        : `<span class="badge under">${formatMoney(budget - spent)} under</span>`;
      return `<div class="budget-row">
  <span class="budget-name"><i class="dot" style="background:${category.color}"></i>${esc(category.label)}</span>
  <span class="budget-spent">${formatMoney(spent)} spent in ${esc(fig.name)}</span>
  <label class="budget-input">$ <input type="number" name="budget-${category.id}" min="0" step="10" value="${budget}"></label>
  <span class="budget-year">${formatMoney(year.byCategory[category.id] || 0)} in ${YEAR}</span>
  ${badge}
</div>`;
    })
    .join('');
  const totalBudget = EXPENSE_CATEGORIES.reduce((t, c) => t + (budgets[c.id] || 0), 0);
  return `${monthNav(fig.month)}
<p class="lede">Set a monthly limit for each kind of spending. The bars on the <a href="#/">overview</a> and the badges here follow these numbers.</p>
<form id="budget-form" class="panel">
  <h3>Monthly budgets</h3>
  ${rows}
  <div class="budget-total"><span>Total monthly budget</span><strong>${formatMoney(totalBudget)}</strong><span>${formatMoney(fig.expenses)} spent in ${esc(fig.name)}</span></div>
  <button type="submit" class="primary">Save budgets</button>
  <p class="form-note" id="budget-note" hidden>Saved — the overview now uses these limits.</p>
</form>`;
}

export function yearView(year) {
  const rows = year.months
    .map((f) => `<tr><th scope="row">${esc(f.name)}</th><td>${formatMoney(f.income)}</td><td>${formatMoney(f.expenses)}</td><td>${formatSigned(f.saved)}</td><td>${Math.round(f.savingsRate * 100)}%</td></tr>`)
    .join('');
  const parts = spendingBreakdown(year);
  return `<div class="month-nav"><h2>The year ${YEAR}</h2></div>
<p class="lede">All twelve months of ${YEAR} for the ${esc(HOUSEHOLD.name)} household — monthly figures and the annual totals they add up to.</p>
<section class="panel">
  <table class="year-table">
    <thead><tr><th scope="col">Month</th><th scope="col">Income</th><th scope="col">Expenses</th><th scope="col">Saved</th><th scope="col">Savings rate</th></tr></thead>
    <tbody>${rows}</tbody>
    <tfoot><tr><th scope="row">Totals — full year</th><td>${formatMoney(year.income)}</td><td>${formatMoney(year.expenses)}</td><td>${formatMoney(year.saved)}</td><td>${Math.round(year.savingsRate * 100)}%</td></tr></tfoot>
  </table>
</section>
<section class="panel">
  <h3>Where the year's money went</h3>
  <p class="panel-sub">${formatMoney(year.expenses)} of spending across ${YEAR}, by category.</p>
  <div class="donut-wrap">${donutChart(parts, year.expenses)}${donutLegend(parts, year.expenses)}</div>
</section>`;
}
