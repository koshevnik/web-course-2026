// Оборачивает обработчик в try/catch: при ошибке отвечает 500
module.exports = (handler) => (req, res) => {
  try {
    handler(req, res);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};
