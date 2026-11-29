import api from './client';

// filters = { month, categoryId, page, limit }
export async function getExpenses(filters) {
  const response = await api.get('/expenses', { params: filters });
  return response.data; // { data, pagination }
}

export async function createExpense(expense) {
  const response = await api.post('/expenses', expense);
  return response.data;
}

export async function updateExpense(id, expense) {
  const response = await api.put(`/expenses/${id}`, expense);
  return response.data;
}

export async function deleteExpense(id) {
  await api.delete(`/expenses/${id}`);
}
