const router = require('express').Router();
const db = require('../db');
const safe = require('./safe');

router.get('/', safe((req, res) => {
  res.json(db.prepare('SELECT * FROM categories ORDER BY name').all());
}));

router.post('/', safe((req, res) => {
  const { name, type } = req.body ?? {};
  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'Укажите название категории' });
  }
  if (!['income', 'expense'].includes(type)) {
    return res.status(400).json({ error: 'type должен быть income или expense' });
  }
  const info = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)')
    .run(name.trim(), type);
  res.status(201).json({ id: info.lastInsertRowid, name: name.trim(), type });
}));

module.exports = router;
