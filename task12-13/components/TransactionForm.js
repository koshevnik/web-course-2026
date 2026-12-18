'use client';

import { useEffect, useState } from 'react';
import { createCategory, getCategories } from '@/lib/api';

const today = () => new Date().toISOString().slice(0, 10);

/**
 * Форма операции. Используется и для добавления, и для редактирования.
 * @param {object} props
 * @param {object} [props.initial] — операция для редактирования (если нет — форма пустая)
 * @param {(data: object) => Promise<void>} props.onSubmit — получает { amount, category_id, date, comment }
 * @param {string} props.submitText — текст на кнопке
 */
export default function TransactionForm({ initial, onSubmit, submitText }) {
  const [categories, setCategories] = useState([]);
  const [type, setType] = useState(initial?.type ?? 'expense');
  const [amount, setAmount] = useState(initial ? String(initial.amount) : '');
  const [categoryId, setCategoryId] = useState(initial ? String(initial.category_id) : '');
  const [date, setDate] = useState(initial?.date ?? today());
  const [comment, setComment] = useState(initial?.comment ?? '');
  const [newCategory, setNewCategory] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function loadCategories() {
    try {
      setCategories(await getCategories());
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  // Показываем только категории выбранного типа
  const visibleCategories = categories.filter((c) => c.type === type);

  function handleTypeChange(e) {
    setType(e.target.value);
    setCategoryId(''); // категория прежнего типа уже не подходит
  }

  async function handleAddCategory() {
    const name = newCategory.trim();
    if (!name) return;
    try {
      const created = await createCategory({ name, type });
      await loadCategories();
      setCategoryId(String(created.id));
      setNewCategory('');
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    // Простая проверка на клиенте (сервер всё равно проверит ещё раз)
    const value = Number(amount);
    if (!value || value <= 0) return setError('Введите сумму больше 0');
    if (!categoryId) return setError('Выберите категорию');
    if (!date) return setError('Укажите дату');

    setSaving(true);
    try {
      await onSubmit({
        amount: value,
        category_id: Number(categoryId),
        date,
        comment: comment.trim(),
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <label>
        Тип
        <select value={type} onChange={handleTypeChange}>
          <option value="expense">Расход</option>
          <option value="income">Доход</option>
        </select>
      </label>

      <label>
        Сумма
        <input
          type="number"
          step="0.01"
          min="0"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
      </label>

      <label>
        Категория
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
          <option value="">— выберите —</option>
          {visibleCategories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </label>

      <div className="new-category">
        <input
          type="text"
          placeholder="Новая категория"
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
        />
        <button type="button" onClick={handleAddCategory}>Создать</button>
      </div>

      <label>
        Дата
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </label>

      <label>
        Комментарий
        <input type="text" value={comment} onChange={(e) => setComment(e.target.value)} />
      </label>

      {error && <p className="error">{error}</p>}

      <button type="submit" className="primary" disabled={saving}>
        {saving ? 'Сохраняем…' : submitText}
      </button>
    </form>
  );
}
