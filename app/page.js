'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/components/StoreProvider';
import KpiStrip from '@/components/KpiStrip';
import BarChart from '@/components/BarChart';
import CategoryBreakdown from '@/components/CategoryBreakdown';
import TransactionModal from '@/components/TransactionModal';
import { IconPlus } from '@/components/Icons';
import { PERIODS, getRange, inRange, summarize, pctChange, monthlySeries, topParties } from '@/lib/analytics';
import { money, formatDate, monthLong } from '@/lib/format';

export default function DashboardPage() {
  const { ready, transactions, settings, addTransaction, loadDemoData } = useStore();
  const [period, setPeriod] = useState('6m');
  const [adding, setAdding] = useState(false);
  const currency = settings.currency;

  const range = useMemo(() => getRange(period), [period]);

  const current = useMemo(
    () => transactions.filter((t) => inRange(t, range.start, range.end)),
    [transactions, range]
  );
  const previous = useMemo(
    () => transactions.filter((t) => inRange(t, range.prevStart, range.prevEnd)),
    [transactions, range]
  );
  const series = useMemo(
    () => monthlySeries(transactions, range.end, Math.max(range.n, 6)),
    [transactions, range]
  );
  const clients = useMemo(() => topParties(current, 'income', 5), [current]);
  const recent = useMemo(
    () => [...transactions].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)).slice(0, 6),
    [transactions]
  );
  const outstanding = useMemo(
    () => transactions.filter((t) => t.type === 'income' && t.status === 'pending'),
    [transactions]
  );

  if (!ready) return <div className="loading">Loading your data…</div>;

  const cur = summarize(current);
  const prev = summarize(previous);
  const hasPrev = previous.length > 0;
  const compareLabel = range.n === 1 ? 'vs last month' : `vs previous ${range.n} months`;
  const outstandingTotal = outstanding.reduce((s, t) => s + t.amount, 0);

  const kpis = [
    {
      label: 'Revenue',
      value: money(cur.income, currency, { decimals: 0 }),
      delta: hasPrev ? pctChange(cur.income, prev.income) : null,
      unit: '%',
      goodWhenUp: true,
    },
    {
      label: 'Expenses',
      value: money(cur.expenses, currency, { decimals: 0 }),
      delta: hasPrev ? pctChange(cur.expenses, prev.expenses) : null,
      unit: '%',
      goodWhenUp: false,
    },
    {
      label: 'Net profit',
      value: money(cur.net, currency, { decimals: 0 }),
      delta: hasPrev ? pctChange(cur.net, prev.net) : null,
      unit: '%',
      goodWhenUp: true,
    },
    {
      label: 'Profit margin',
      value: `${cur.margin.toFixed(1)}%`,
      delta: hasPrev ? cur.margin - prev.margin : null,
      unit: ' pts',
      goodWhenUp: true,
    },
  ];

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Dashboard</h1>
          <p className="sub">
            {settings.businessName}, {range.n === 1 ? monthLong(range.end) : `${monthLong(range.start)} to ${monthLong(range.end)}`}
          </p>
        </div>
        <div className="head-actions">
          <label className="sr-only" htmlFor="period">
            Reporting period
          </label>
          <select id="period" value={period} onChange={(e) => setPeriod(e.target.value)}>
            {PERIODS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
          <button className="btn btn-primary" onClick={() => setAdding(true)}>
            <IconPlus /> Add transaction
          </button>
        </div>
      </header>

      {transactions.length === 0 ? (
        <section className="panel empty">
          <h2>No transactions yet</h2>
          <p className="muted">Add your first sale or expense, or load sample data to see how the dashboard works.</p>
          <div className="empty-actions">
            <button className="btn btn-primary" onClick={() => setAdding(true)}>
              <IconPlus /> Add transaction
            </button>
            <button className="btn" onClick={loadDemoData}>
              Load sample data
            </button>
          </div>
        </section>
      ) : (
        <>
          <KpiStrip items={kpis} compareLabel={compareLabel} />

          {outstanding.length > 0 && (
            <p className="notice">
              <strong>{money(outstandingTotal, currency, { decimals: 0 })}</strong> across {outstanding.length}{' '}
              {outstanding.length === 1 ? 'invoice is' : 'invoices are'} awaiting payment.{' '}
              <Link href="/transactions">View transactions</Link>
            </p>
          )}

          <div className="grid-main">
            <section className="panel">
              <div className="panel-head">
                <h2>Revenue and expenses by month</h2>
              </div>
              <BarChart data={series} currency={currency} />
            </section>

            <section className="panel">
              <div className="panel-head">
                <h2>Breakdown by category</h2>
              </div>
              <CategoryBreakdown transactions={current} currency={currency} />
            </section>
          </div>

          <div className="grid-secondary">
            <section className="panel">
              <div className="panel-head">
                <h2>Recent transactions</h2>
                <Link href="/transactions" className="link">
                  See all
                </Link>
              </div>
              <ul className="recent">
                {recent.map((t) => (
                  <li key={t.id}>
                    <div>
                      <strong>{t.description}</strong>
                      <span className="muted">
                        {t.party ? `${t.party}, ` : ''}
                        {formatDate(t.date)}
                      </span>
                    </div>
                    <span className={`amount ${t.type}`}>
                      {t.type === 'income' ? '+' : '−'}
                      {money(t.amount, currency)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="panel">
              <div className="panel-head">
                <h2>Top clients this period</h2>
              </div>
              {clients.length === 0 ? (
                <p className="empty-inline">No client revenue in this period.</p>
              ) : (
                <ol className="clients">
                  {clients.map((c) => (
                    <li key={c.name}>
                      <span>{c.name}</span>
                      <strong>{money(c.total, currency, { decimals: 0 })}</strong>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>
        </>
      )}

      {adding && <TransactionModal onSave={addTransaction} onClose={() => setAdding(false)} />}
    </div>
  );
}
