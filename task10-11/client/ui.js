function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

export function fillSelect(select, categories, firstLabel) {
  select.replaceChildren(
    new Option(firstLabel, ''),
    ...categories.map((c) => new Option(c.name, c.id))
  );
}

export function renderList(list, items, { onEdit, onDelete }) {
  const rows = items.map((t) => {
    const li = element('li', '');
    li.className = t.type;
    const edit = element('button', 'Изменить');
    edit.onclick = () => onEdit(t);
    const remove = element('button', 'Удалить');
    remove.onclick = () => onDelete(t.id);
    li.append(
      element('span', `${t.date}, ${t.category_name}. ${t.comment ?? ''}`),
      element('strong', `${t.type === 'income' ? '+' : '−'}${t.amount.toFixed(2)}`),
      edit, remove
    );
    return li;
  });
  list.replaceChildren(...(rows.length ? rows : [element('p', 'Операций нет')]));
}

export function renderSummary(node, items) {
  let income = 0;
  let expense = 0;
  for (const t of items) {
    if (t.type === 'income') income += t.amount;
    else expense += t.amount;
  }
  node.textContent = `Доходы: ${income.toFixed(2)} | Расходы: ${expense.toFixed(2)} | Баланс: ${(income - expense).toFixed(2)}`;
}
