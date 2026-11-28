// The household, its categories and the year of demo entries the site opens with.
//
// Everything the site shows is computed from these entries, so the figures agree on every page.
// The generator is deterministic: the same seed makes the same year, every load, on every machine.

export const HOUSEHOLD = {
  name: 'Maya & Daniel Alvarez',
  home: 'Maple Street',
  goalLabel: 'House deposit fund',
  goalTarget: 40000,
};

export const YEAR = 2026;
export const DEFAULT_MONTH = 10; // November, the current month

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const INCOME_CATEGORIES = [
  { id: 'salary-maya', label: 'Salary — Maya', color: '#205c40' },
  { id: 'salary-daniel', label: 'Salary — Daniel', color: '#3d7a5c' },
  { id: 'freelance', label: 'Freelance & other', color: '#7ba889' },
];

export const EXPENSE_CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#205c40' },
  { id: 'utilities', label: 'Utilities', color: '#4a7fb5' },
  { id: 'groceries', label: 'Groceries', color: '#d9932c' },
  { id: 'transport', label: 'Transport', color: '#7a6fb0' },
  { id: 'dining', label: 'Dining out', color: '#c25e7e' },
  { id: 'health', label: 'Health', color: '#4fb0a5' },
  { id: 'kids', label: 'Kids & school', color: '#8a9a3b' },
  { id: 'home', label: 'Home & garden', color: '#a5713f' },
  { id: 'fun', label: 'Fun & leisure', color: '#5b8dd9' },
  { id: 'subscriptions', label: 'Subscriptions', color: '#6b7c8c' },
  { id: 'gifts', label: 'Gifts', color: '#b3402e' },
  { id: 'other', label: 'Other', color: '#99917f' },
];

export const ALL_CATEGORIES = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];

export function categoryById(id) {
  return ALL_CATEGORIES.find((c) => c.id === id) || EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1];
}

export function isIncomeCategory(id) {
  return INCOME_CATEGORIES.some((c) => c.id === id);
}

// Monthly spending limits the household sets for itself, in dollars.
export const DEFAULT_BUDGETS = {
  housing: 1900,
  utilities: 420,
  groceries: 950,
  transport: 420,
  dining: 300,
  health: 220,
  kids: 260,
  home: 180,
  fun: 260,
  subscriptions: 60,
  gifts: 120,
  other: 120,
};

// A small seeded random source, so the demo year feels lived-in but never changes between loads.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pad = (n) => String(n).padStart(2, '0');

export function seedEntries() {
  const rand = mulberry32(20261128);
  const near = (base, spread) => Math.max(1, Math.round(base + (rand() * 2 - 1) * spread));
  const entries = [];
  let seq = 0;
  const add = (month, day, desc, category, amount) => {
    seq += 1;
    entries.push({
      id: `seed-${seq}`,
      date: `${YEAR}-${pad(month + 1)}-${pad(day)}`,
      desc,
      category,
      type: isIncomeCategory(category) ? 'income' : 'expense',
      amount,
    });
  };

  for (let m = 0; m < 12; m += 1) {
    // Income: two salaries and Maya's occasional freelance work.
    add(m, 1, 'Salary — Maya (nurse)', 'salary-maya', 3850);
    add(m, 15, 'Salary — Daniel (teacher)', 'salary-daniel', 3420);
    const freelance = [420, 0, 610, 350, 0, 520, 280, 0, 690, 410, 480, 300][m];
    if (freelance) add(m, 20, 'Freelance design work', 'freelance', freelance);

    // Housing and the standing bills.
    add(m, 1, 'Rent — Maple Street', 'housing', 1850);
    add(m, 6, 'Electricity bill', 'utilities', near(m > 5 && m < 9 ? 148 : 112, 22));
    add(m, 9, 'Water and sewer', 'utilities', near(62, 8));
    add(m, 12, 'Broadband', 'utilities', 70);
    add(m, 12, 'Mobile phones (two lines)', 'utilities', 85);

    // Groceries, roughly weekly.
    [3, 10, 17, 24].forEach((day, i) => {
      const big = m === 10 && i === 3 ? 268 : m === 11 && i === 2 ? 244 : 0;
      add(m, day, ['Weekly shop — FreshMart', 'Weekly shop — market', 'Weekly shop — FreshMart', 'Top-up shop — bakery and deli'][i], 'groceries', big || near(148, 42));
    });
    add(m, 21, 'Pantry staples and cleaning', 'groceries', near(74, 18));

    // Getting around.
    add(m, 5, 'Fuel', 'transport', near(56, 10));
    add(m, 19, 'Fuel', 'transport', near(52, 10));
    add(m, 2, 'Transit passes', 'transport', 98);
    if (m === 0 || m === 6) add(m, 14, 'Car insurance (six months)', 'transport', 420);
    if (m === 3) add(m, 22, 'Car service and tyres', 'transport', 260);
    if (m === 8) add(m, 16, 'Train tickets to see family', 'transport', 132);

    // Eating out.
    add(m, 8, 'Pizza night with the kids', 'dining', near(54, 8));
    add(m, 18, 'Lunch near work', 'dining', near(38, 9));
    if (m % 2 === 0) add(m, 26, 'Dinner at Saffron Table', 'dining', near(86, 14));
    if (m === 10) add(m, 27, 'Thanksgiving dinner out', 'dining', 148);
    if (m === 11) add(m, 20, 'Holiday meal with friends', 'dining', 112);

    // Health.
    add(m, 11, 'Pharmacy', 'health', near(34, 12));
    if (m === 2) add(m, 15, 'Dentist — check-up and filling', 'health', 180);
    if (m === 5) add(m, 9, 'Optician — new lenses', 'health', 150);
    if (m === 8) add(m, 23, 'Glasses for Leo', 'health', 130);

    // The children.
    add(m, 4, 'Music lessons', 'kids', 75);
    add(m, 13, 'School lunches', 'kids', near(88, 10));
    if (m === 7) add(m, 25, 'Back-to-school supplies', 'kids', 210);
    if (m === 4) add(m, 17, 'School trip contribution', 'kids', 64);

    // Around the house.
    add(m, 21, 'Household bits — hardware store', 'home', near(58, 26));
    if (m === 4) add(m, 10, 'Garden plants and soil', 'home', 96);
    if (m === 9) add(m, 30, 'Halloween decorations and pumpkins', 'home', 58);

    // Fun.
    if (m % 2 === 1) add(m, 14, 'Cinema — family matinee', 'fun', 42);
    if (m === 5) add(m, 27, 'Weekend away — cabin by the lake', 'fun', 380);
    if (m === 9) add(m, 19, 'Day trip to the coast', 'fun', 148);
    if (m === 11) add(m, 28, 'Ice skating and hot chocolate', 'fun', 64);

    // Subscriptions, itemised so the total is easy to check.
    add(m, 3, 'Music streaming', 'subscriptions', 11);
    add(m, 3, 'Film and TV streaming', 'subscriptions', 15);
    add(m, 3, 'Cloud storage', 'subscriptions', 3);
    add(m, 3, 'News subscription', 'subscriptions', 17);

    // Gifts and the rest.
    if ([2, 4, 9].includes(m)) add(m, 16, 'Birthday gifts', 'gifts', near(78, 14));
    if (m === 11) add(m, 15, 'Christmas gifts', 'gifts', 640);
    add(m, 24, 'Haircuts', 'other', 45);
    if (m % 3 === 0) add(m, 28, 'Books and stationery', 'other', near(36, 10));
  }

  return entries.sort((a, b) => (a.date < b.date ? -1 : 1));
}
