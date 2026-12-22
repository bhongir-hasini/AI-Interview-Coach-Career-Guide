import api from './api';

export const uploadResumeFile = async (file) => {
  const formData = new FormData();
  formData.append('resume', file);

  const response = await api.post('/resume/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const fetchResumes = async () => {
  const response = await api.get('/resume');
  return response.data;
};

export const fetchResumeById = async (id) => {
  const response = await api.get(`/resume/${id}`);
  return response.data;
};

export const deleteResumeById = async (id) => {
  const response = await api.delete(`/resume/${id}`);
  return response.data;
};
