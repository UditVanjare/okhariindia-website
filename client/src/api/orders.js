import api from './client.js';

export const checkoutOrder = (payload) => {
  return api.post('/orders/checkout', payload);
};

export const verifyPayment = (payload) => {
  return api.post('/orders/verify', payload);
};

export const fetchMyOrders = () => {
  return api.get('/orders/mine');
};

export const fetchOrderById = (id) => {
  return api.get(`/orders/${id}`);
};

