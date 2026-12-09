const router = require('express').Router();
const db = require('../db');
const safe = require('./safe');

const SELECT = `SELECT t.*, c.name AS category_name, c.type
  FROM transactions t JOIN categories c ON c.id = t.category_id`;
const findById = (id) => db.prepare(`${SELECT} WHERE t.id = ?`).get(id);

function validate({ amount, category_id, date, comment }) {
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
    return 'Сумма должна быть числом больше 0';
  }
  if (!Number.isInteger(category_id) ||
      !db.prepare('SELECT id FROM categories WHERE id = ?').get(category_id)) {
    return 'Категория не существует';
  }
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      Number.isNaN(Date.parse(date))) {
    return 'Дата нужна в формате ГГГГ-ММ-ДД';
  }
  if (comment != null && typeof comment !== 'string') return 'Комментарий должен быть строкой';
  return null;
}

router.get('/', safe((req, res) => {
  const filters = [
    ['category_id', 't.category_id = ?'],
    ['type', 'c.type = ?'],
    ['from', 't.date >= ?'],
    ['to', 't.date <= ?'],
  ];
  const where = [];
  const params = [];
  for (const [key, condition] of filters) {
    const value = req.query[key];
    if (value === undefined || value === '') continue;
    if (typeof value !== 'string') return res.status(400).json({ error: `Неверный параметр ${key}` });
    where.push(condition);
    params.push(value);
  }
  const clause = where.length ? ` WHERE ${where.join(' AND ')}` : '';
  res.json(db.prepare(`${SELECT}${clause} ORDER BY t.date DESC, t.id DESC`).all(...params));
}));

router.post('/', safe((req, res) => {
  const body = req.body ?? {};
  const error = validate(body);
  if (error) return res.status(400).json({ error });
  const info = db.prepare(
    'INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)'
  ).run(body.amount, body.category_id, body.date, body.comment ?? '');
  res.status(201).json(findById(info.lastInsertRowid));
}));

router.put('/:id', safe((req, res) => {
  const { id } = req.params;
  if (!findById(id)) return res.status(404).json({ error: 'Операция не найдена' });
  const body = req.body ?? {};
  const error = validate(body);
  if (error) return res.status(400).json({ error });
  db.prepare('UPDATE transactions SET amount=?, category_id=?, date=?, comment=? WHERE id=?')
    .run(body.amount, body.category_id, body.date, body.comment ?? '', id);
  res.json(findById(id));
}));

router.delete('/:id', safe((req, res) => {
  const info = db.prepare('DELETE FROM transactions WHERE id = ?').run(req.params.id);
  if (!info.changes) return res.status(404).json({ error: 'Операция не найдена' });
  res.json({ success: true });
}));

module.exports = router;
