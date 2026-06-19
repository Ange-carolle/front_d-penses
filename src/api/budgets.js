import api from './axios';

export const fetchBudgets = async (params = {}) => {
  const { data } = await api.get('/budgets/', { params });
  return data;
};

export const createBudget = async (payload) => {
  const { data } = await api.post('/budgets/', payload);
  return data;
};

export const updateBudget = async (id, payload) => {
  const { data } = await api.patch(`/budgets/${id}/`, payload);
  return data;
};

export const deleteBudget = async (id) => {
  await api.delete(`/budgets/${id}/`);
};