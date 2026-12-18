'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import TransactionForm from '@/components/TransactionForm';
import { deleteTransaction, getTransaction, updateTransaction } from '@/lib/api';

export default function TransactionPage() {
  const { id } = useParams(); // динамический сегмент [id] из URL
  const router = useRouter();
  const [transaction, setTransaction] = useState(null);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getTransaction(id)
      .then(setTransaction)
      .catch((err) => setError(err.message));
  }, [id]);

  async function handleSave(data) {
    const updated = await updateTransaction(id, data);
    setTransaction(updated);
    setEditing(false);
  }

  async function handleDelete() {
    try {
      await deleteTransaction(id);
      router.push('/');
    } catch (err) {
      setError(err.message);
    }
  }

  if (error && !transaction) {
    return (
      <>
        <p className="error">{error}</p>
        <Link href="/">← К списку</Link>
      </>
    );
  }
  if (!transaction) return <p>Загрузка…</p>;

  return (
    <>
      <Link href="/">← К списку</Link>
      <h1>Операция №{transaction.id}</h1>

      {editing ? (
        <>
          <TransactionForm initial={transaction} onSubmit={handleSave} submitText="Сохранить" />
          <button type="button" onClick={() => setEditing(false)}>Отмена</button>
        </>
      ) : (
        <>
          <dl className="details">
            <dt>Тип</dt><dd>{transaction.type === 'income' ? 'Доход' : 'Расход'}</dd>
            <dt>Сумма</dt><dd className={transaction.type}>{transaction.amount.toFixed(2)}</dd>
            <dt>Категория</dt><dd>{transaction.category_name}</dd>
            <dt>Дата</dt><dd>{transaction.date}</dd>
            <dt>Комментарий</dt><dd>{transaction.comment || '—'}</dd>
          </dl>
          {error && <p className="error">{error}</p>}
          <div className="actions">
            <button type="button" className="primary" onClick={() => setEditing(true)}>Редактировать</button>
            <button type="button" onClick={handleDelete}>Удалить</button>
          </div>
        </>
      )}
    </>
  );
}
