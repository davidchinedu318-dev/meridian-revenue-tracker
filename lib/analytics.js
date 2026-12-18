import { monthShort } from './format';

export const PERIODS = [
  { id: 'this-month', label: 'This month' },
  { id: '3m', label: 'Last 3 months' },
  { id: '6m', label: 'Last 6 months' },
  { id: 'ytd', label: 'Year to date' },
  { id: '12m', label: 'Last 12 months' },
];

function ymToKey(ym) {
  const y = Math.floor(ym / 12);
  const m = ym % 12;
  return `${y}-${String(m + 1).padStart(2, '0')}`;
}

/** Month keys ("YYYY-MM") for the chosen period and the equal-length period before it. */
export function getRange(periodId, now = new Date()) {
  const cur = now.getFullYear() * 12 + now.getMonth();
  const n =
    periodId === 'this-month' ? 1
    : periodId === '3m' ? 3
    : periodId === '6m' ? 6
    : periodId === 'ytd' ? now.getMonth() + 1
    : 12;
  return {
    n,
    start: ymToKey(cur - (n - 1)),
    end: ymToKey(cur),
    prevStart: ymToKey(cur - (2 * n - 1)),
    prevEnd: ymToKey(cur - n),
  };
}

export function inRange(tx, startKey, endKey) {
  const k = tx.date.slice(0, 7);
  return k >= startKey && k <= endKey;
}

export function summarize(txs) {
  let income = 0;
  let expenses = 0;
  for (const t of txs) {
    if (t.type === 'income') income += t.amount;
    else expenses += t.amount;
  }
  const net = income - expenses;
  const margin = income > 0 ? (net / income) * 100 : 0;
  return { income, expenses, net, margin };
}

export function pctChange(current, previous) {
  if (!previous) return null;
  return ((current - previous) / Math.abs(previous)) * 100;
}

export function monthlySeries(txs, endKey, count) {
  const [ey, em] = endKey.split('-').map(Number);
  const endYm = ey * 12 + (em - 1);
  const out = [];
  for (let i = count - 1; i >= 0; i--) {
    const key = ymToKey(endYm - i);
    out.push({ key, label: monthShort(key), income: 0, expenses: 0 });
  }
  const index = new Map(out.map((o, i) => [o.key, i]));
  for (const t of txs) {
    const i = index.get(t.date.slice(0, 7));
    if (i === undefined) continue;
    if (t.type === 'income') out[i].income += t.amount;
    else out[i].expenses += t.amount;
  }
  return out;
}

export function categoryTotals(txs, type) {
  const map = new Map();
  for (const t of txs) {
    if (t.type !== type) continue;
    map.set(t.category, (map.get(t.category) || 0) + t.amount);
  }
  return [...map.entries()]
    .map(([name, total]) => ({ name, total }))
    .sort((a, b) => b.total - a.total);
}

export function topParties(txs, type, limit = 5) {
  const map = new Map();
  for (const t of txs) {
    if (t.type !== type || !t.party) continue;
    map.set(t.party, (map.get(t.party) || 0) + t.amount);
  }
  return [...map.entries()]
    .map(([name, total]) => ({ name, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, limit);
}
