import api from './client';

export async function getMonthSummary(month) {
  const response = await api.get('/summary/month', { params: { month } });
  return response.data; // { month, total, count, byCategory }
}

export async function getYearSummary(year) {
  const response = await api.get('/summary/year', { params: { year } });
  return response.data; // { year, total, byMonth }
}
