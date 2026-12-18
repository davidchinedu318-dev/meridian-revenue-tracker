'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { loadData, saveData } from '@/lib/storage';
import { generateSeed } from '@/lib/data';

const StoreContext = createContext(null);

const DEFAULT_SETTINGS = { businessName: 'My Business', currency: 'USD' };

function uid() {
  return `tx_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export function StoreProvider({ children }) {
  const [state, setState] = useState({
    ready: false,
    transactions: [],
    settings: DEFAULT_SETTINGS,
  });

  // Load once on the client. First visit gets demo data so the dashboard is never empty.
  useEffect(() => {
    const saved = loadData();
    if (saved) {
      setState({
        ready: true,
        transactions: saved.transactions,
        settings: { ...DEFAULT_SETTINGS, ...saved.settings },
      });
    } else {
      setState({
        ready: true,
        transactions: generateSeed(),
        settings: { ...DEFAULT_SETTINGS, businessName: 'Meridian Studio' },
      });
    }
  }, []);

  useEffect(() => {
    if (state.ready) {
      saveData({ transactions: state.transactions, settings: state.settings });
    }
  }, [state]);

  const addTransaction = useCallback((tx) => {
    setState((s) => ({ ...s, transactions: [{ ...tx, id: uid() }, ...s.transactions] }));
  }, []);

  const updateTransaction = useCallback((id, patch) => {
    setState((s) => ({
      ...s,
      transactions: s.transactions.map((t) => (t.id === id ? { ...t, ...patch, id } : t)),
    }));
  }, []);

  const deleteTransaction = useCallback((id) => {
    setState((s) => ({ ...s, transactions: s.transactions.filter((t) => t.id !== id) }));
  }, []);

  const updateSettings = useCallback((patch) => {
    setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
  }, []);

  const loadDemoData = useCallback(() => {
    setState((s) => ({ ...s, transactions: generateSeed() }));
  }, []);

  const clearTransactions = useCallback(() => {
    setState((s) => ({ ...s, transactions: [] }));
  }, []);

  const replaceAll = useCallback((data) => {
    setState((s) => ({
      ...s,
      transactions: data.transactions,
      settings: { ...s.settings, ...(data.settings || {}) },
    }));
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      updateSettings,
      loadDemoData,
      clearTransactions,
      replaceAll,
    }),
    [state, addTransaction, updateTransaction, deleteTransaction, updateSettings, loadDemoData, clearTransactions, replaceAll]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}
