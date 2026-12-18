'use client';

/**
 * Фильтры — это параметры GET-запроса, сервер применяет их в SQL.
 * @param {object} props
 * @param {object} props.filters — { type, category_id, from, to }
 * @param {Array} props.categories
 * @param {(filters: object) => void} props.onChange
 */
export default function Filters({ filters, categories, onChange }) {
  function update(field, value) {
    const next = { ...filters, [field]: value };
    // при смене типа сбрасываем категорию — она может не подойти
    if (field === 'type') next.category_id = '';
    onChange(next);
  }

  const visibleCategories = filters.type
    ? categories.filter((c) => c.type === filters.type)
    : categories;

  return (
    <div className="filters">
      <label>
        Тип
        <select value={filters.type} onChange={(e) => update('type', e.target.value)}>
          <option value="">Все</option>
          <option value="income">Доходы</option>
          <option value="expense">Расходы</option>
        </select>
      </label>

      <label>
        Категория
        <select value={filters.category_id} onChange={(e) => update('category_id', e.target.value)}>
          <option value="">Все</option>
          {visibleCategories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </label>

      <label>
        С
        <input type="date" value={filters.from} onChange={(e) => update('from', e.target.value)} />
      </label>

      <label>
        По
        <input type="date" value={filters.to} onChange={(e) => update('to', e.target.value)} />
      </label>

      <button type="button" onClick={() => onChange({ type: '', category_id: '', from: '', to: '' })}>
        Сбросить
      </button>
    </div>
  );
}
