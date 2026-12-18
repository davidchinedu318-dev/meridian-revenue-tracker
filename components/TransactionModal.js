'use client';

import { useEffect, useRef, useState } from 'react';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '@/lib/data';
import { todayISO } from '@/lib/format';
import { IconX } from './Icons';

export default function TransactionModal({ initial, onSave, onClose }) {
  const [form, setForm] = useState(() =>
    initial
      ? { ...initial, amount: String(initial.amount) }
      : {
          type: 'income',
          date: todayISO(),
          amount: '',
          description: '',
          party: '',
          category: INCOME_CATEGORIES[0],
          status: 'paid',
        }
  );
  const [error, setError] = useState('');
  const firstField = useRef(null);

  useEffect(() => {
    firstField.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const categories = form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const setType = (type) => {
    const list = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    setForm((f) => ({ ...f, type, category: list.includes(f.category) ? f.category : list[0] }));
  };

  const submit = (e) => {
    e.preventDefault();
    const amount = parseFloat(form.amount);
    if (!form.description.trim()) return setError('Add a short description.');
    if (!form.date) return setError('Choose a date.');
    if (!(amount > 0)) return setError('Enter an amount greater than zero.');
    onSave({
      type: form.type,
      date: form.date,
      amount: Math.round(amount * 100) / 100,
      description: form.description.trim(),
      party: form.party.trim(),
      category: form.category,
      status: form.status,
    });
    onClose();
  };

  const partyLabel = form.type === 'income' ? 'Client' : 'Vendor';

  return (
    <div className="backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="tx-title">
        <div className="modal-head">
          <h2 id="tx-title">{initial ? 'Edit transaction' : 'Add transaction'}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <IconX />
          </button>
        </div>

        <form onSubmit={submit} noValidate>
          <div className="seg seg-block" role="group" aria-label="Transaction type">
            <button type="button" className={form.type === 'income' ? 'is-on' : ''} onClick={() => setType('income')}>
              Revenue
            </button>
            <button type="button" className={form.type === 'expense' ? 'is-on' : ''} onClick={() => setType('expense')}>
              Expense
            </button>
          </div>

          <div className="field">
            <label htmlFor="f-desc">Description</label>
            <input
              id="f-desc"
              ref={firstField}
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              placeholder={form.type === 'income' ? 'e.g. Website redesign, invoice 1042' : 'e.g. Office rent'}
            />
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="f-amount">Amount</label>
              <input
                id="f-amount"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                value={form.amount}
                onChange={(e) => set('amount', e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div className="field">
              <label htmlFor="f-date">Date</label>
              <input id="f-date" type="date" value={form.date} onChange={(e) => set('date', e.target.value)} />
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="f-party">{partyLabel}</label>
              <input id="f-party" value={form.party} onChange={(e) => set('party', e.target.value)} placeholder="Optional" />
            </div>
            <div className="field">
              <label htmlFor="f-cat">Category</label>
              <select id="f-cat" value={form.category} onChange={(e) => set('category', e.target.value)}>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="field">
            <label htmlFor="f-status">Status</label>
            <select id="f-status" value={form.status} onChange={(e) => set('status', e.target.value)}>
              <option value="paid">Paid</option>
              <option value="pending">{form.type === 'income' ? 'Awaiting payment' : 'Scheduled'}</option>
            </select>
          </div>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <div className="modal-actions">
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {initial ? 'Save changes' : 'Add transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
