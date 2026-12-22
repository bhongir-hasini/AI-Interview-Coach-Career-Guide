import api from './api';

export const analyzeSkillGap = async (payload = {}) => {
  const response = await api.post('/gap/analyze', payload);
  return response.data;
};

export const fetchLatestSkillGap = async () => {
  const response = await api.get('/gap/latest');
  return response.data;
};

export const fetchSkillGapHistory = async () => {
  const response = await api.get('/gap/history');
  return response.data;
};
