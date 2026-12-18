import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { validateTransaction } from '@/lib/validate';

const SELECT_ONE_SQL = `
  SELECT t.id, t.amount, t.category_id, t.date, t.comment,
         c.name AS category_name, c.type AS type
  FROM transactions t
  JOIN categories c ON c.id = t.category_id
  WHERE t.id = ?
`;

// В Next.js 15+ params — это Promise, поэтому его нужно await-ить
async function getId(context) {
  const { id } = await context.params;
  return Number(id);
}

// GET /api/transactions/:id — одна операция (нужна странице деталей)
export async function GET(request, context) {
  try {
    const id = await getId(context);
    const row = db.prepare(SELECT_ONE_SQL).get(id);
    if (!row) {
      return NextResponse.json({ error: 'Операция не найдена' }, { status: 404 });
    }
    return NextResponse.json(row);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// PUT /api/transactions/:id — обновить операцию
export async function PUT(request, context) {
  try {
    const id = await getId(context);
    const body = await request.json();

    const exists = db.prepare('SELECT id FROM transactions WHERE id = ?').get(id);
    if (!exists) {
      return NextResponse.json({ error: 'Операция не найдена' }, { status: 404 });
    }

    const error = validateTransaction(body);
    if (error) {
      return NextResponse.json({ error }, { status: 400 });
    }

    const { amount, category_id, date, comment } = body;
    db.prepare(
      'UPDATE transactions SET amount = ?, category_id = ?, date = ?, comment = ? WHERE id = ?'
    ).run(amount, category_id, date, comment ?? null, id);

    return NextResponse.json(db.prepare(SELECT_ONE_SQL).get(id));
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// DELETE /api/transactions/:id — удалить операцию
export async function DELETE(request, context) {
  try {
    const id = await getId(context);
    const result = db.prepare('DELETE FROM transactions WHERE id = ?').run(id);
    if (result.changes === 0) {
      return NextResponse.json({ error: 'Операция не найдена' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
