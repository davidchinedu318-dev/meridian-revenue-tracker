import { pad, toISO } from './format';

export const INCOME_CATEGORIES = [
  'Services',
  'Consulting',
  'Subscriptions',
  'Product sales',
  'Other income',
];

export const EXPENSE_CATEGORIES = [
  'Payroll',
  'Rent & utilities',
  'Marketing',
  'Software',
  'Supplies',
  'Travel',
  'Taxes & fees',
  'Other expenses',
];

export const ALL_CATEGORIES = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];

export const CATEGORY_COLORS = [
  '#0F766E',
  '#2F6F9F',
  '#7A5C9E',
  '#B7791F',
  '#4C8C4A',
  '#C2410C',
  '#6B7A8F',
  '#9C4A6B',
];

function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CLIENTS = [
  'Northwind Traders',
  'Alder & Co',
  'Brightline Logistics',
  'Kestrel Studio',
  'Harbor Foods',
  'Meridian Health',
  'Cobalt Systems',
  'Juniper Retail',
];

const INCOME_SOURCES = [
  {
    category: 'Services',
    items: ['Website redesign', 'Monthly retainer', 'Brand identity package', 'Maintenance contract'],
  },
  {
    category: 'Consulting',
    items: ['Strategy workshop', 'Operations audit', 'Discovery sprint'],
  },
  {
    category: 'Subscriptions',
    items: ['Annual platform licence', 'Support plan renewal'],
  },
  {
    category: 'Product sales',
    items: ['Template bundle', 'Starter kit order'],
  },
];

/**
 * Builds 12 months of believable demo data ending today.
 * Deterministic (seeded) so the demo looks the same every time.
 */
export function generateSeed(now = new Date()) {
  const rand = mulberry32(2026);
  const r = (min, max) => min + rand() * (max - min);
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];
  const round = (n, step = 10) => Math.round(n / step) * step;

  const today = toISO(now);
  const pendingAfter = toISO(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 21));
  const out = [];
  let n = 0;

  const push = (date, type, description, party, category, amount) => {
    if (date > today) return;
    out.push({
      id: `demo_${++n}`,
      date,
      type,
      description,
      party,
      category,
      amount,
      status: type === 'income' && date > pendingAfter ? 'pending' : 'paid',
    });
  };

  const curYm = now.getFullYear() * 12 + now.getMonth();

  for (let i = 11; i >= 0; i--) {
    const ym = curYm - i;
    const y = Math.floor(ym / 12);
    const m = ym % 12;
    const growth = 1 + (11 - i) * 0.035;
    const d = (day) => `${y}-${pad(m + 1)}-${pad(Math.min(day, 28))}`;

    const invoices = Math.floor(r(5, 9));
    for (let k = 0; k < invoices; k++) {
      const src = pick(INCOME_SOURCES);
      push(
        d(Math.floor(r(1, 29))),
        'income',
        pick(src.items),
        pick(CLIENTS),
        src.category,
        round(r(900, 5200) * growth)
      );
    }

    push(d(1), 'expense', 'Office rent', 'Lakeview Properties', 'Rent & utilities', 2400);
    push(d(26), 'expense', 'Monthly payroll', 'Payroll run', 'Payroll', round(9800 * (1 + (11 - i) * 0.012), 50));
    push(d(5), 'expense', 'Cloud hosting and tools', 'Software vendors', 'Software', round(r(380, 620)));
    push(d(12), 'expense', 'Ad campaigns', 'Meta and Google Ads', 'Marketing', round(r(500, 1600)));
    push(d(16), 'expense', 'Office supplies', 'Staples', 'Supplies', round(r(90, 380)));
    push(d(20), 'expense', 'Bank and processing fees', 'Payment processor', 'Taxes & fees', round(r(180, 520)));
    if (rand() > 0.4) {
      push(d(9), 'expense', 'Client site visit', 'Airline and hotel', 'Travel', round(r(250, 1100)));
    }
  }

  out.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return out;
}
