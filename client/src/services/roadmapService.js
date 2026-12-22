import api from './api';

export const fetchLatestRoadmap = async () => {
  const response = await api.get('/roadmap/latest');
  return response.data;
};

export const generatePersonalizedRoadmap = async (payload = {}) => {
  const response = await api.post('/roadmap/generate', payload);
  return response.data;
};
