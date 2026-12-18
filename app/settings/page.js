'use client';

import { useRef, useState } from 'react';
import { useStore } from '@/components/StoreProvider';
import ConfirmDialog from '@/components/ConfirmDialog';
import { IconDownload, IconUpload } from '@/components/Icons';
import { CURRENCIES, todayISO } from '@/lib/format';
import { downloadFile } from '@/lib/csv';

export default function SettingsPage() {
  const { ready, settings, transactions, updateSettings, loadDemoData, clearTransactions, replaceAll } = useStore();
  const fileRef = useRef(null);
  const [message, setMessage] = useState(null); // { kind: 'ok' | 'error', text }
  const [confirm, setConfirm] = useState(null); // 'clear' | 'demo' | null

  if (!ready) return <div className="loading">Loading your data…</div>;

  const exportBackup = () => {
    downloadFile(
      `tally-backup-${todayISO()}.json`,
      JSON.stringify({ settings, transactions }, null, 2),
      'application/json'
    );
    setMessage({ kind: 'ok', text: 'Backup downloaded.' });
  };

  const importBackup = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        const valid =
          data &&
          Array.isArray(data.transactions) &&
          data.transactions.every(
            (t) => t && typeof t.date === 'string' && typeof t.amount === 'number' && (t.type === 'income' || t.type === 'expense')
          );
        if (!valid) throw new Error('bad shape');
        const cleaned = data.transactions.map((t, i) => ({
          id: t.id || `imp_${Date.now().toString(36)}_${i}`,
          date: t.date,
          type: t.type,
          description: String(t.description || 'Imported transaction'),
          party: String(t.party || ''),
          category: String(t.category || (t.type === 'income' ? 'Other income' : 'Other expenses')),
          amount: t.amount,
          status: t.status === 'pending' ? 'pending' : 'paid',
        }));
        replaceAll({ transactions: cleaned, settings: data.settings });
        setMessage({ kind: 'ok', text: `Restored ${cleaned.length} transactions from the backup.` });
      } catch {
        setMessage({ kind: 'error', text: 'That file is not a valid Tally backup. Choose a .json file exported from this page.' });
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="page narrow">
      <header className="page-head">
        <div>
          <h1>Settings</h1>
          <p className="sub">Business details, currency and your data.</p>
        </div>
      </header>

      {message && (
        <p className={`notice ${message.kind === 'error' ? 'is-error' : ''}`} role="status">
          {message.text}
        </p>
      )}

      <section className="panel">
        <div className="panel-head">
          <h2>Business</h2>
        </div>
        <div className="field">
          <label htmlFor="s-name">Business name</label>
          <input
            id="s-name"
            value={settings.businessName}
            onChange={(e) => updateSettings({ businessName: e.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor="s-cur">Currency</label>
          <select id="s-cur" value={settings.currency} onChange={(e) => updateSettings({ currency: e.target.value })}>
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>
          <p className="hint">Changes how amounts are displayed. Stored values are not converted.</p>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Your data</h2>
        </div>
        <p className="muted block">
          Everything is saved in this browser on this device. Download a backup before clearing browser data or switching computers.
        </p>
        <div className="row-actions">
          <button className="btn" onClick={exportBackup}>
            <IconDownload /> Download backup
          </button>
          <button className="btn" onClick={() => fileRef.current?.click()}>
            <IconUpload /> Restore from backup
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={importBackup} />
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Reset</h2>
        </div>
        <p className="muted block">Start from a clean slate, or bring back the sample data used in the demo.</p>
        <div className="row-actions">
          <button className="btn" onClick={() => setConfirm('demo')}>
            Load sample data
          </button>
          <button className="btn btn-danger-outline" onClick={() => setConfirm('clear')}>
            Delete all transactions
          </button>
        </div>
      </section>

      {confirm === 'clear' && (
        <ConfirmDialog
          title="Delete all transactions?"
          body={`All ${transactions.length} transactions will be removed from this browser. Download a backup first if you may need them.`}
          confirmLabel="Delete everything"
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            clearTransactions();
            setConfirm(null);
            setMessage({ kind: 'ok', text: 'All transactions deleted.' });
          }}
        />
      )}
      {confirm === 'demo' && (
        <ConfirmDialog
          title="Replace your data with sample data?"
          body="Your current transactions will be replaced by 12 months of demo transactions."
          confirmLabel="Load sample data"
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            loadDemoData();
            setConfirm(null);
            setMessage({ kind: 'ok', text: 'Sample data loaded.' });
          }}
        />
      )}
    </div>
  );
}
