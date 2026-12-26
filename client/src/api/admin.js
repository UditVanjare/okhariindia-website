import api from './client.js';

// Dashboard
export const fetchDashboardStats = () => api.get('/admin/dashboard');

// Products
export const fetchAdminProducts = (params) => api.get('/admin/products', { params });
export const createAdminProduct = (data) => api.post('/admin/products', data);
export const updateAdminProduct = (id, data) => api.put(`/admin/products/${id}`, data);
export const deleteAdminProduct = (id) => api.delete(`/admin/products/${id}`);

// Categories
export const fetchAdminCategories = () => api.get('/admin/categories');
export const createAdminCategory = (data) => api.post('/admin/categories', data);
export const updateAdminCategory = (id, data) => api.put(`/admin/categories/${id}`, data);
export const deleteAdminCategory = (id) => api.delete(`/admin/categories/${id}`);

// Orders
export const fetchAdminOrders = (params) => api.get('/admin/orders', { params });
export const updateAdminOrderStatus = (id, data) => api.patch(`/admin/orders/${id}/status`, data);
export const updateAdminOrderTracking = (id, data) => api.patch(`/admin/orders/${id}/tracking`, data);
export const reviewAdminOrderCancellation = (id, data) =>
  api.patch(`/admin/orders/${id}/cancel-review`, data);

// Enquiries
export const fetchAdminEnquiries = (params) => api.get('/admin/enquiries', { params });
export const updateAdminEnquiry = (id, data) => api.patch(`/admin/enquiries/${id}`, data);

// Settings
export const updateAdminSettings = (data) => api.put('/admin/settings', data);


// Upload
export const uploadImage = (formData) => {
  return api.post('/admin/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const uploadVideo = (formData) => {
  return api.post('/admin/upload-video', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

