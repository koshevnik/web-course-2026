// Все запросы к нашему API в одном месте.
// Пути относительные (/api/...), потому что фронтенд и бэкенд — один проект.

async function request(url, options) {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Ошибка сервера (${response.status})`);
  }
  return data;
}

const jsonOptions = (method, body) => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

export const getCategories = () => request('/api/categories');
export const createCategory = (category) => request('/api/categories', jsonOptions('POST', category));

export function getTransactions(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  const query = params.toString();
  return request('/api/transactions' + (query ? `?${query}` : ''));
}

export const getTransaction = (id) => request(`/api/transactions/${id}`);
export const createTransaction = (data) => request('/api/transactions', jsonOptions('POST', data));
export const updateTransaction = (id, data) => request(`/api/transactions/${id}`, jsonOptions('PUT', data));
export const deleteTransaction = (id) => request(`/api/transactions/${id}`, { method: 'DELETE' });
