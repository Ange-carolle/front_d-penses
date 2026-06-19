import api from './axios';

export const registerUser = async (payload) => {
  const { data } = await api.post('/auth/register/', payload);
  return data;
};

export const loginUser = async (payload) => {
  const { data } = await api.post('/auth/login/', payload);
  return data;
};

export const logoutUser = async (refresh) => {
  const { data } = await api.post('/auth/logout/', { refresh });
  return data;
};

export const fetchProfile = async () => {
  const { data } = await api.get('/auth/profile/');
  return data;
};

export const updateProfile = async (payload) => {
  const { data } = await api.patch('/auth/profile/', payload);
  return data;
};