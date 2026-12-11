import api from './client.js';

export const fetchPublicSettings = () => {
  return api.get('/settings/public');
};

