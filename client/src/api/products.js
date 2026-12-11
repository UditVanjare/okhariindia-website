import api from './client.js';

export const fetchProducts = (params = {}) => {
  return api.get('/products', { params });
};

export const fetchProductBySlug = (slug) => {
  return api.get(`/products/${slug}`);
};

export const fetchCategories = () => {
  return api.get('/categories');
};

