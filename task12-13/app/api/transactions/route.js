import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { validateTransaction } from '@/lib/validate';

// Общий SELECT: подтягиваем название и тип категории
const SELECT_SQL = `
  SELECT t.id, t.amount, t.category_id, t.date, t.comment,
         c.name AS category_name, c.type AS type
  FROM transactions t
  JOIN categories c ON c.id = t.category_id
`;

// GET /api/transactions?category_id=&type=&from=&to=
// Фильтрация происходит в SQL (WHERE), а не на клиенте.
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const conditions = [];
    const params = [];

    const categoryId = searchParams.get('category_id');
    const type = searchParams.get('type');
    const from = searchParams.get('from');
    const to = searchParams.get('to');

    if (categoryId) {
      conditions.push('t.category_id = ?');
      params.push(Number(categoryId));
    }
    if (type) {
      conditions.push('c.type = ?');
      params.push(type);
    }
    if (from) {
      conditions.push('t.date >= ?');
      params.push(from);
    }
    if (to) {
      conditions.push('t.date <= ?');
      params.push(to);
    }

    const where = conditions.length ? ' WHERE ' + conditions.join(' AND ') : '';
    const rows = db.prepare(SELECT_SQL + where + ' ORDER BY t.date DESC, t.id DESC').all(...params);
    return NextResponse.json(rows);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST /api/transactions — создать операцию
export async function POST(request) {
  try {
    const body = await request.json();
    const error = validateTransaction(body);
    if (error) {
      return NextResponse.json({ error }, { status: 400 });
    }

    const { amount, category_id, date, comment } = body;
    const result = db
      .prepare('INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)')
      .run(amount, category_id, date, comment ?? null);

    const created = db.prepare(SELECT_SQL + ' WHERE t.id = ?').get(result.lastInsertRowid);
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
