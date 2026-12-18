'use client';

import { useMemo, useState } from 'react';
import { useStore } from '@/components/StoreProvider';
import TransactionModal from '@/components/TransactionModal';
import ConfirmDialog from '@/components/ConfirmDialog';
import {
  IconPlus,
  IconDownload,
  IconSearch,
  IconEdit,
  IconTrash,
  IconArrowUp,
  IconArrowDown,
} from '@/components/Icons';
import { money, formatDate } from '@/lib/format';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '@/lib/data';
import { toCSV, downloadFile } from '@/lib/csv';
import { todayISO } from '@/lib/format';

const PAGE_SIZE = 10;
const EMPTY_FILTERS = { q: '', type: 'all', category: 'all', status: 'all', from: '', to: '' };

export default function TransactionsPage() {
  const { ready, transactions, settings, addTransaction, updateTransaction, deleteTransaction } = useStore();
  const currency = settings.currency;

  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [sort, setSort] = useState({ key: 'date', dir: 'desc' });
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null); // a transaction, 'new', or null
  const [deleting, setDeleting] = useState(null);

  const setFilter = (key, value) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  };

  const filtered = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    const rows = transactions.filter((t) => {
      if (filters.type !== 'all' && t.type !== filters.type) return false;
      if (filters.category !== 'all' && t.category !== filters.category) return false;
      if (filters.status !== 'all' && t.status !== filters.status) return false;
      if (filters.from && t.date < filters.from) return false;
      if (filters.to && t.date > filters.to) return false;
      if (q) {
        const hay = `${t.description} ${t.party} ${t.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    const dir = sort.dir === 'asc' ? 1 : -1;
    rows.sort((a, b) => {
      if (sort.key === 'amount') return (a.amount - b.amount) * dir;
      if (sort.key === 'date') return a.date === b.date ? 0 : (a.date < b.date ? -1 : 1) * dir;
      return String(a[sort.key]).localeCompare(String(b[sort.key])) * dir;
    });
    return rows;
  }, [transactions, filters, sort]);

  if (!ready) return <div className="loading">Loading your data…</div>;

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pages);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const totals = filtered.reduce(
    (acc, t) => {
      if (t.type === 'income') acc.income += t.amount;
      else acc.expenses += t.amount;
      return acc;
    },
    { income: 0, expenses: 0 }
  );

  const filtersActive = JSON.stringify(filters) !== JSON.stringify(EMPTY_FILTERS);

  const toggleSort = (key) => {
    setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: key === 'amount' || key === 'date' ? 'desc' : 'asc' }));
  };

  const SortHead = ({ k, children, className }) => (
    <th className={className} aria-sort={sort.key === k ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
      <button className="sort-btn" onClick={() => toggleSort(k)}>
        {children}
        {sort.key === k && (sort.dir === 'asc' ? <IconArrowUp width={13} height={13} /> : <IconArrowDown width={13} height={13} />)}
      </button>
    </th>
  );

  const handleSave = (tx) => {
    if (editing && editing !== 'new') updateTransaction(editing.id, tx);
    else addTransaction(tx);
  };

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Transactions</h1>
          <p className="sub">Every sale and expense, in one searchable list.</p>
        </div>
        <div className="head-actions">
          <button
            className="btn"
            disabled={filtered.length === 0}
            onClick={() => downloadFile(`transactions-${todayISO()}.csv`, toCSV(filtered))}
          >
            <IconDownload /> Export CSV
          </button>
          <button className="btn btn-primary" onClick={() => setEditing('new')}>
            <IconPlus /> Add transaction
          </button>
        </div>
      </header>

      <section className="filters" aria-label="Filters">
        <div className="search">
          <IconSearch />
          <input
            type="search"
            placeholder="Search description, client or category"
            value={filters.q}
            onChange={(e) => setFilter('q', e.target.value)}
            aria-label="Search transactions"
          />
        </div>
        <select value={filters.type} onChange={(e) => setFilter('type', e.target.value)} aria-label="Type">
          <option value="all">All types</option>
          <option value="income">Revenue</option>
          <option value="expense">Expenses</option>
        </select>
        <select value={filters.category} onChange={(e) => setFilter('category', e.target.value)} aria-label="Category">
          <option value="all">All categories</option>
          <optgroup label="Revenue">
            {INCOME_CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </optgroup>
          <optgroup label="Expenses">
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </optgroup>
        </select>
        <select value={filters.status} onChange={(e) => setFilter('status', e.target.value)} aria-label="Status">
          <option value="all">Any status</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
        </select>
        <label className="date-filter">
          From
          <input type="date" value={filters.from} onChange={(e) => setFilter('from', e.target.value)} />
        </label>
        <label className="date-filter">
          To
          <input type="date" value={filters.to} onChange={(e) => setFilter('to', e.target.value)} />
        </label>
        {filtersActive && (
          <button className="btn btn-ghost" onClick={() => { setFilters(EMPTY_FILTERS); setPage(1); }}>
            Clear filters
          </button>
        )}
      </section>

      <section className="panel flush">
        <div className="summary-line">
          <span>
            <strong>{filtered.length}</strong> {filtered.length === 1 ? 'transaction' : 'transactions'}
          </span>
          <span>
            Revenue <strong className="pos">{money(totals.income, currency, { decimals: 0 })}</strong>
          </span>
          <span>
            Expenses <strong className="neg">{money(totals.expenses, currency, { decimals: 0 })}</strong>
          </span>
          <span>
            Net <strong>{money(totals.income - totals.expenses, currency, { decimals: 0 })}</strong>
          </span>
        </div>

        {visible.length === 0 ? (
          <div className="empty">
            <h2>{transactions.length === 0 ? 'No transactions yet' : 'Nothing matches those filters'}</h2>
            <p className="muted">
              {transactions.length === 0
                ? 'Add your first sale or expense to get started.'
                : 'Try a different search or clear the filters.'}
            </p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <SortHead k="date">Date</SortHead>
                  <SortHead k="description">Description</SortHead>
                  <SortHead k="category">Category</SortHead>
                  <th>Status</th>
                  <SortHead k="amount" className="num">Amount</SortHead>
                  <th className="actions-col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visible.map((t) => (
                  <tr key={t.id}>
                    <td className="nowrap">{formatDate(t.date)}</td>
                    <td>
                      <strong>{t.description}</strong>
                      {t.party && <span className="cell-sub">{t.party}</span>}
                    </td>
                    <td>{t.category}</td>
                    <td>
                      <span className={`badge ${t.status}`}>
                        {t.status === 'paid' ? 'Paid' : t.type === 'income' ? 'Awaiting payment' : 'Scheduled'}
                      </span>
                    </td>
                    <td className={`num amount ${t.type}`}>
                      {t.type === 'income' ? '+' : '−'}
                      {money(t.amount, currency)}
                    </td>
                    <td className="actions-col">
                      <button className="icon-btn" onClick={() => setEditing(t)} aria-label={`Edit ${t.description}`}>
                        <IconEdit />
                      </button>
                      <button className="icon-btn danger" onClick={() => setDeleting(t)} aria-label={`Delete ${t.description}`}>
                        <IconTrash />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {filtered.length > PAGE_SIZE && (
          <div className="pager">
            <span className="muted">
              Showing {(safePage - 1) * PAGE_SIZE + 1} to {Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length}
            </span>
            <div>
              <button className="btn" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
                Previous
              </button>
              <button className="btn" disabled={safePage >= pages} onClick={() => setPage(safePage + 1)}>
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      {editing && (
        <TransactionModal
          key={editing === 'new' ? 'new' : editing.id}
          initial={editing === 'new' ? null : editing}
          onSave={handleSave}
          onClose={() => setEditing(null)}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete this transaction?"
          body={`“${deleting.description}” for ${money(deleting.amount, currency)} will be removed. This can't be undone.`}
          confirmLabel="Delete transaction"
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            deleteTransaction(deleting.id);
            setDeleting(null);
          }}
        />
      )}
    </div>
  );
}
