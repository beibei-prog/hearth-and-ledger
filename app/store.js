// The site's state: the entries and budgets, kept in localStorage so edits survive a reload.
//
// On the very first load the store seeds itself from data.js, so the site opens full of real
// figures. After that, whatever the household adds, edits or deletes is what it sees.

import { DEFAULT_BUDGETS, DEFAULT_MONTH, seedEntries } from './data.js';

const STORAGE_KEY = 'hearth-and-ledger/v1';

export const state = {
  entries: [],
  budgets: { ...DEFAULT_BUDGETS },
  month: DEFAULT_MONTH, // 0-based month the pages are looking at
  filter: 'all', // entries page: 'all', 'income', 'expense' or a category id
  editingId: null, // entry open in the form, or null when adding
};

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ entries: state.entries, budgets: state.budgets }));
  } catch {
    // Storage can be unavailable (private windows); the site still works for the visit.
  }
}

export function loadState() {
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
  } catch {
    saved = null;
  }
  if (saved && Array.isArray(saved.entries) && saved.entries.length) {
    state.entries = saved.entries;
    state.budgets = { ...DEFAULT_BUDGETS, ...(saved.budgets || {}) };
  } else {
    state.entries = seedEntries();
    state.budgets = { ...DEFAULT_BUDGETS };
    persist();
  }
}

export function addEntry(entry) {
  state.entries.push({ ...entry, id: `e-${Date.now()}-${Math.floor(Math.random() * 1e6)}` });
  state.entries.sort((a, b) => (a.date < b.date ? -1 : 1));
  persist();
}

export function updateEntry(id, entry) {
  const at = state.entries.findIndex((e) => e.id === id);
  if (at !== -1) state.entries[at] = { ...entry, id };
  state.entries.sort((a, b) => (a.date < b.date ? -1 : 1));
  persist();
}

export function deleteEntry(id) {
  state.entries = state.entries.filter((e) => e.id !== id);
  if (state.editingId === id) state.editingId = null;
  persist();
}

export function setBudget(categoryId, amount) {
  state.budgets[categoryId] = amount;
  persist();
}

export function resetDemoData() {
  state.entries = seedEntries();
  state.budgets = { ...DEFAULT_BUDGETS };
  state.editingId = null;
  state.filter = 'all';
  persist();
}
