'use client';

import { useEffect, useState } from 'react';
import Filters from '@/components/Filters';
import Summary from '@/components/Summary';
import TransactionList from '@/components/TransactionList';
import { deleteTransaction, getCategories, getTransactions } from '@/lib/api';

const EMPTY_FILTERS = { type: '', category_id: '', from: '', to: '' };

export default function HomePage() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [filtersReady, setFiltersReady] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // Восстанавливаем последний фильтр из localStorage (только настройка интерфейса)
  useEffect(() => {
    try {
      const saved = localStorage.getItem('zen-filters');
      if (saved) setFilters({ ...EMPTY_FILTERS, ...JSON.parse(saved) });
    } catch {
      // битый JSON в localStorage — игнорируем
    }
    setFiltersReady(true);
  }, []);

  useEffect(() => {
    getCategories().then(setCategories).catch((err) => setError(err.message));
  }, []);

  // При каждом изменении фильтров заново запрашиваем данные у сервера
  useEffect(() => {
    if (!filtersReady) return;
    localStorage.setItem('zen-filters', JSON.stringify(filters));

    let cancelled = false;
    setLoading(true);
    getTransactions(filters)
      .then((data) => {
        if (!cancelled) {
          setTransactions(data);
          setError('');
        }
      })
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [filters, filtersReady]);

  async function handleDelete(id) {
    try {
      await deleteTransaction(id);
      setTransactions((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <h1>Операции</h1>
      <Summary transactions={transactions} />
      <Filters filters={filters} categories={categories} onChange={setFilters} />
      {error && <p className="error">{error}</p>}
      {loading ? <p>Загрузка…</p> : <TransactionList transactions={transactions} onDelete={handleDelete} />}
    </>
  );
}
