// The router and the wiring: which page the address asks for, and what every control does.
//
//   #/           the overview      #/entries    the month's entries, with the add/edit form
//   #/budgets    set a budget      #/year       the whole year, month by month
//
// window.__shotReady is false while a page renders and true once it is on screen, so a
// screenshot script knows when to capture.

import { HOUSEHOLD, YEAR, isIncomeCategory } from './data.js';
import { monthFigures, yearFigures } from './figures.js';
import {
  addEntry, deleteEntry, loadState, resetDemoData, setBudget, state, updateEntry,
} from './store.js';
import { budgetsView, entriesView, overviewView, yearView } from './views.js';

const app = document.getElementById('app');
const navLinks = [...document.querySelectorAll('header nav a')];

const TITLES = {
  '/': 'Overview',
  '/entries': 'Entries',
  '/budgets': 'Budgets',
  '/year': `Year ${YEAR}`,
};

function route() {
  const match = location.hash.match(/^#(\/[a-z]*)?/);
  const path = match && match[1] ? match[1] : '/';
  return TITLES[path] ? path : '/';
}

function render() {
  window.__shotReady = false;
  const path = route();
  const fig = monthFigures(state.entries, state.month);
  const year = yearFigures(state.entries);
  document.title = `${TITLES[path]} | Hearth & Ledger`;
  if (path === '/entries') app.innerHTML = entriesView(state, fig);
  else if (path === '/budgets') app.innerHTML = budgetsView(fig, year, state.budgets);
  else if (path === '/year') app.innerHTML = yearView(year);
  else app.innerHTML = overviewView(fig, year, state.budgets);
  for (const link of navLinks) {
    link.classList.toggle('active', link.getAttribute('href') === `#${path}`);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

// One listener for everything the pages contain, so re-rendering never loses a control.
app.addEventListener('click', (event) => {
  const nav = event.target.closest('[data-nav]');
  if (nav) {
    state.month = Math.min(11, Math.max(0, state.month + Number(nav.dataset.nav)));
    render();
    return;
  }
  const edit = event.target.closest('[data-edit]');
  if (edit) {
    state.editingId = edit.dataset.edit;
    render();
    const form = document.getElementById('entry-form');
    if (form) form.scrollIntoView({ block: 'start' });
    return;
  }
  const del = event.target.closest('[data-delete]');
  if (del) {
    deleteEntry(del.dataset.delete);
    render();
    return;
  }
  if (event.target.id === 'cancel-edit') {
    state.editingId = null;
    render();
  }
});

app.addEventListener('change', (event) => {
  if (event.target.id === 'filter-select') {
    state.filter = event.target.value;
    render();
  }
});

app.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  if (form.id === 'entry-form') {
    const data = new FormData(form);
    const category = String(data.get('category'));
    const entry = {
      date: String(data.get('date')),
      desc: String(data.get('desc')).trim(),
      category,
      type: isIncomeCategory(category) ? 'income' : 'expense',
      amount: Math.abs(Math.round(Number(data.get('amount')))),
    };
    if (!entry.desc || !entry.date || !(entry.amount > 0)) return;
    if (state.editingId) updateEntry(state.editingId, entry);
    else addEntry(entry);
    state.editingId = null;
    state.month = Number(entry.date.slice(5, 7)) - 1;
    render();
  }
  if (form.id === 'budget-form') {
    const data = new FormData(form);
    for (const [name, value] of data.entries()) {
      if (name.startsWith('budget-')) {
        setBudget(name.slice('budget-'.length), Math.max(0, Math.round(Number(value) || 0)));
      }
    }
    render();
    const note = document.getElementById('budget-note');
    if (note) note.hidden = false;
  }
});

document.getElementById('reset-data').addEventListener('click', () => {
  resetDemoData();
  render();
});

document.querySelector('footer .household').textContent =
  `The household budget of ${HOUSEHOLD.name}, ${HOUSEHOLD.home}. Figures are kept on this device.`;

loadState();
window.addEventListener('hashchange', render);
render();
