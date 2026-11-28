// The charts, drawn from the same figures as the tables: budget bars as HTML, the spending
// breakdown as an SVG donut, and the twelve-month strip as a row of small columns.

import { formatMoney } from './figures.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// One horizontal bar per expense category: how much of its monthly budget is spent.
// Over-budget bars turn red and say so; the rest stay green.
export function budgetBars(rows) {
  const items = rows
    .map(({ category, spent, budget }) => {
      const pct = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;
      const over = spent > budget;
      const note = over ? `${formatMoney(spent - budget)} over` : `${formatMoney(budget - spent)} left`;
      return `<div class="bar-row">
  <span class="bar-label"><i class="dot" style="background:${category.color}"></i>${esc(category.label)}</span>
  <span class="bar-track"><span class="bar-fill${over ? ' over' : ''}" style="width:${pct}%"></span></span>
  <span class="bar-amount">${formatMoney(spent)} <em>of ${formatMoney(budget)}</em></span>
  <span class="bar-note${over ? ' over' : ''}">${note}</span>
</div>`;
    })
    .join('');
  return `<div class="bars">${items}</div>`;
}

// A donut of where the money went. Segments use pathLength so each share is a plain percentage.
export function donutChart(parts, total) {
  let offset = 25; // start at the top
  const segments = parts
    .map(({ category, amount }) => {
      const share = total > 0 ? (amount / total) * 100 : 0;
      const seg = `<circle class="donut-seg" r="70" cx="90" cy="90" pathLength="100"
        stroke="${category.color}" stroke-dasharray="${Math.max(0, share - 0.7)} ${100 - Math.max(0, share - 0.7)}"
        stroke-dashoffset="${offset}" />`;
      offset -= share;
      return seg;
    })
    .join('');
  return `<svg class="donut" viewBox="0 0 180 180" role="img" aria-label="Spending by category">
  <circle class="donut-ring" r="70" cx="90" cy="90" pathLength="100" />
  ${segments}
  <text class="donut-total" x="90" y="86" text-anchor="middle">${formatMoney(total)}</text>
  <text class="donut-caption" x="90" y="106" text-anchor="middle">spent</text>
</svg>`;
}

// The legend that belongs with the donut: category, amount and share of spending.
export function donutLegend(parts, total) {
  const items = parts
    .map(({ category, amount }) => {
      const share = total > 0 ? Math.round((amount / total) * 100) : 0;
      return `<li><i class="dot" style="background:${category.color}"></i><span>${esc(category.label)}</span><strong>${formatMoney(amount)}</strong><em>${share}%</em></li>`;
    })
    .join('');
  return `<ul class="legend">${items}</ul>`;
}

// Twelve small columns, one per month of the year: what was saved, month by month.
// A month that spent more than it earned dips below the line in red.
export function yearStrip(months) {
  const max = Math.max(1, ...months.map((f) => Math.abs(f.saved)));
  const cols = months
    .map((f) => {
      const height = Math.max(4, Math.round((Math.abs(f.saved) / max) * 40));
      const cls = f.saved < 0 ? 'neg' : 'pos';
      return `<div class="strip-col" title="${esc(f.name)}: ${formatMoney(f.saved)} saved">
  <span class="strip-amount">${formatMoney(f.saved)}</span>
  <span class="strip-bar ${cls}" style="height:${height}px"></span>
  <span class="strip-month">${esc(f.name.slice(0, 3))}</span>
</div>`;
    })
    .join('');
  return `<div class="strip">${cols}</div>`;
}
