import api from './api';

export const startMockInterview = async (interviewParams) => {
  const response = await api.post('/interview/start', interviewParams);
  return response.data;
};

export const fetchInterviewById = async (id) => {
  const response = await api.get(`/interview/${id}`);
  return response.data;
};

export const submitInterviewAnswer = async (interviewId, answerText) => {
  const response = await api.post(`/interview/${interviewId}/answer`, { answerText });
  return response.data;
};

export const fetchInterviewHistory = async () => {
  const response = await api.get('/interview/history');
  return response.data;
};

export const fetchInterviewResult = async (id) => {
  const response = await api.get(`/interview/${id}/result`);
  return response.data;
};
