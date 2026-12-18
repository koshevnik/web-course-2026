'use client';

import { useRouter } from 'next/navigation';
import TransactionForm from '@/components/TransactionForm';
import { createTransaction } from '@/lib/api';

export default function AddPage() {
  const router = useRouter();

  async function handleSubmit(data) {
    await createTransaction(data);
    router.push('/'); // после сохранения возвращаемся к списку
  }

  return (
    <>
      <h1>Новая операция</h1>
      <TransactionForm onSubmit={handleSubmit} submitText="Добавить" />
    </>
  );
}
