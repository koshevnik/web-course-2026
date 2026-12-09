const BASE = 'http://localhost:3001';

async function request(path, method = 'GET', body) {
  let response;
  try {
    response = await fetch(BASE + path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Нет связи с сервером. Запущен ли он?');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error ?? `Ошибка ${response.status}`);
  return data;
}

export const getCategories = () => request('/categories');
export const createCategory = (data) => request('/categories', 'POST', data);
export const getTransactions = (filters) =>
  request('/transactions?' + new URLSearchParams(
    Object.entries(filters).filter(([, value]) => value) // убираем пустые параметры URL
  ));
export const createTransaction = (data) => request('/transactions', 'POST', data);
export const updateTransaction = (id, data) => request(`/transactions/${id}`, 'PUT', data);
export const deleteTransaction = (id) => request(`/transactions/${id}`, 'DELETE');
