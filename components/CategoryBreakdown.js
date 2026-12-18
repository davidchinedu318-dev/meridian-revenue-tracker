'use client';

import { useMemo, useState } from 'react';
import { categoryTotals } from '@/lib/analytics';
import { CATEGORY_COLORS } from '@/lib/data';
import { money } from '@/lib/format';

export default function CategoryBreakdown({ transactions, currency }) {
  const [tab, setTab] = useState('expense');
  const rows = useMemo(() => categoryTotals(transactions, tab), [transactions, tab]);
  const total = rows.reduce((sum, r) => sum + r.total, 0);

  return (
    <div>
      <div className="seg" role="tablist" aria-label="Breakdown type">
        <button
          role="tab"
          aria-selected={tab === 'expense'}
          className={tab === 'expense' ? 'is-on' : ''}
          onClick={() => setTab('expense')}
        >
          Expenses
        </button>
        <button
          role="tab"
          aria-selected={tab === 'income'}
          className={tab === 'income' ? 'is-on' : ''}
          onClick={() => setTab('income')}
        >
          Revenue
        </button>
      </div>

      {rows.length === 0 ? (
        <p className="empty-inline">
          No {tab === 'income' ? 'revenue' : 'expenses'} recorded in this period.
        </p>
      ) : (
        <ul className="bar-list">
          {rows.map((r, i) => {
            const pct = total ? (r.total / total) * 100 : 0;
            return (
              <li key={r.name}>
                <div className="bar-list-top">
                  <span>{r.name}</span>
                  <span>
                    {money(r.total, currency, { decimals: 0 })}
                    <em>{pct.toFixed(0)}%</em>
                  </span>
                </div>
                <div className="track">
                  <div
                    className="fill"
                    style={{ width: `${pct}%`, background: CATEGORY_COLORS[i % CATEGORY_COLORS.length] }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
