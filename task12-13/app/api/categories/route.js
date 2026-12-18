import { NextResponse } from 'next/server';
import db from '@/lib/db';

// GET /api/categories — все категории
export async function GET() {
  try {
    const categories = db.prepare('SELECT * FROM categories ORDER BY id').all();
    return NextResponse.json(categories);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST /api/categories — создать категорию { name, type }
export async function POST(request) {
  try {
    const body = await request.json();
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const { type } = body;

    if (!name) {
      return NextResponse.json({ error: 'name не должно быть пустым' }, { status: 400 });
    }
    if (type !== 'income' && type !== 'expense') {
      return NextResponse.json({ error: "type должен быть 'income' или 'expense'" }, { status: 400 });
    }

    const result = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)').run(name, type);
    const created = db.prepare('SELECT * FROM categories WHERE id = ?').get(result.lastInsertRowid);
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
