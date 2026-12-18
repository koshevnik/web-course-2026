// Единственное место, где открывается соединение с базой.
// Все route handlers импортируют `db` отсюда.
import Database from 'better-sqlite3';
import path from 'path';

// На Vercel файловая система только для чтения, писать можно лишь в /tmp.
// Локально база лежит в корне проекта.
const dbPath = process.env.VERCEL
  ? '/tmp/database.sqlite'
  : path.join(process.cwd(), 'database.sqlite');

function createDb() {
  const db = new Database(dbPath);
  db.pragma('foreign_keys = ON');

  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('income', 'expense'))
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount REAL NOT NULL,
      category_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      comment TEXT,
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );
  `);

  // Стартовые категории, если таблица пустая
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM categories').get();
  if (count === 0) {
    const insert = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)');
    insert.run('Еда', 'expense');
    insert.run('Транспорт', 'expense');
    insert.run('Зарплата', 'income');
  }

  return db;
}

// В режиме dev Next перезагружает модули при каждой правке файла.
// Кладём соединение в globalThis, чтобы не открывать базу заново каждый раз.
const db = globalThis.__zenDb ?? createDb();
if (process.env.NODE_ENV !== 'production') {
  globalThis.__zenDb = db;
}

export default db;
