import api from './axios';

export const fetchDashboard = async (month, year) => {
  const { data } = await api.get('/stats/dashboard/', { params: { month, year } });
  return data;
};

export const fetchMonthlyEvolution = async (year) => {
  const { data } = await api.get('/stats/monthly/', { params: { year } });
  return data;
};

export const fetchCategoryBreakdown = async (params = {}) => {
  const { data } = await api.get('/stats/categories/', { params });
  return data;
};