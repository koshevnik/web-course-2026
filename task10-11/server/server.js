const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/categories', require('./routes/categories'));
app.use('/transactions', require('./routes/transactions'));

app.use((req, res) => res.status(404).json({ error: 'Роут не найден' }));
app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({ error: status === 400 ? 'Некорректный JSON' : 'Ошибка сервера' });
});

app.listen(3001, () => console.log('Сервер: http://localhost:3001'));
