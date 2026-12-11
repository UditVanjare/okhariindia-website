import api from './client.js';

export const submitEnquiry = (enquiryData) => {
  return api.post('/enquiries', enquiryData);
};

