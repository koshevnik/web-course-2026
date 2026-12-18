// Серверная валидация операции. Возвращает текст ошибки или null.
import db from './db';

export function validateTransaction(body) {
  const { amount, category_id, date } = body ?? {};

  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
    return 'amount должен быть числом больше 0';
  }

  if (!Number.isInteger(category_id)) {
    return 'category_id должен быть целым числом';
  }
  const category = db.prepare('SELECT id FROM categories WHERE id = ?').get(category_id);
  if (!category) {
    return 'Категории с таким category_id не существует';
  }

  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return 'date должна быть строкой в формате ГГГГ-ММ-ДД';
  }

  return null;
}
