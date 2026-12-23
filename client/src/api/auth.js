import api from './client.js';

export const registerUser = (userData) => {
  return api.post('/auth/register', userData);
};

export const loginUser = (credentials) => {
  return api.post('/auth/login', credentials);
};

export const fetchGoogleConfig = () => {
  return api.get('/auth/google-config');
};

export const googleAuthUser = (payload) => {
  return api.post('/auth/google', payload);
};

export const logoutUser = () => {
  return api.post('/auth/logout');
};

export const fetchCurrentUser = () => {
  return api.get('/auth/me');
};

export const addAddress = (address) => {
  return api.post('/auth/addresses', address);
};

export const deleteAddress = (addressId) => {
  return api.delete(`/auth/addresses/${addressId}`);
};

