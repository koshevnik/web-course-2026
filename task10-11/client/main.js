import * as api from './api.js';
import { fillSelect, renderList, renderSummary } from './ui.js';

async function init() {
  const byId = (id) => document.getElementById(id);
  const opForm = byId('op-form');
  const catForm = byId('cat-form');
  const filterForm = byId('filter-form');
  const op = opForm.elements;
  const filter = filterForm.elements;
  let categories = [];
  let editingId = null;
  let lastRequest = 0;

  const showError = (text) => { byId('message').textContent = text; };
  async function run(action) {
    showError('');
    try { await action(); } catch (err) { showError(err.message); }
  }

  const fillOpCategories = () =>
    fillSelect(op.category_id, categories.filter((c) => c.type === op.type.value), 'Категория');

  async function loadCategories() {
    categories = await api.getCategories();
    const selected = filter.category_id.value;
    fillSelect(filter.category_id, categories, 'Все категории');
    filter.category_id.value = selected;
    fillOpCategories();
  }

  async function loadTransactions() {
    const current = ++lastRequest;
    const items = await api.getTransactions(Object.fromEntries(new FormData(filterForm)));
    if (current !== lastRequest) return; // пришёл устаревший ответ
    renderList(byId('list'), items, { onEdit: startEdit, onDelete: remove });
    renderSummary(byId('summary'), items);
  }

  function resetEdit() {
    editingId = null;
    opForm.reset();
    fillOpCategories();
    byId('form-title').textContent = 'Новая операция';
    byId('cancel').hidden = true;
  }

  function startEdit(t) {
    editingId = t.id;
    op.amount.value = t.amount;
    op.type.value = t.type;
    fillOpCategories();
    op.category_id.value = t.category_id;
    op.date.value = t.date;
    op.comment.value = t.comment ?? '';
    byId('form-title').textContent = 'Редактирование операции';
    byId('cancel').hidden = false;
    opForm.scrollIntoView();
  }

  const remove = (id) => run(async () => {
    await api.deleteTransaction(id);
    if (id === editingId) resetEdit();
    await loadTransactions();
  });

  opForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = {
      amount: Number(op.amount.value),
      category_id: Number(op.category_id.value),
      date: op.date.value,
      comment: op.comment.value.trim(),
    };
    if (!(data.amount > 0) || !data.category_id || !data.date) {
      return showError('Заполните сумму (больше 0), категорию и дату');
    }
    run(async () => {
      if (editingId) await api.updateTransaction(editingId, data);
      else await api.createTransaction(data);
      resetEdit();
      await loadTransactions();
    });
  });

  catForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(catForm));
    if (!data.name.trim()) return showError('Введите название категории');
    run(async () => {
      await api.createCategory(data);
      catForm.reset();
      await loadCategories();
    });
  });

  const saveFilter = () =>
    localStorage.setItem('filter', JSON.stringify(Object.fromEntries(new FormData(filterForm))));
  filterForm.addEventListener('change', () => { saveFilter(); run(loadTransactions); });
  filterForm.addEventListener('submit', (event) => event.preventDefault());
  // reset очищает поля после события, поэтому ждём один тик
  filterForm.addEventListener('reset', () => setTimeout(() => { saveFilter(); run(loadTransactions); }));

  op.type.addEventListener('change', fillOpCategories);
  byId('cancel').addEventListener('click', resetEdit);

  document.documentElement.classList.toggle('dark', localStorage.getItem('theme') === 'dark');
  byId('theme').addEventListener('click', () => {
    const dark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  });

  await run(async () => {
    await loadCategories();
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem('filter')) ?? {}; } catch { /* оставляем пустой */ }
    for (const [key, value] of Object.entries(saved)) {
      if (filter[key]) filter[key].value = value;
    }
    await loadTransactions();
  });
}

init();
