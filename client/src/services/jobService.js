import api from './api';

export const createJobFromText = async (jobData) => {
  const response = await api.post('/jobs', jobData);
  return response.data;
};

export const uploadJobFile = async (file, metadata = {}) => {
  const formData = new FormData();
  formData.append('jobFile', file);
  if (metadata.title) formData.append('title', metadata.title);
  if (metadata.company) formData.append('company', metadata.company);

  const response = await api.post('/jobs/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const fetchJobs = async () => {
  const response = await api.get('/jobs');
  return response.data;
};

export const fetchJobById = async (id) => {
  const response = await api.get(`/jobs/${id}`);
  return response.data;
};

export const deleteJobById = async (id) => {
  const response = await api.delete(`/jobs/${id}`);
  return response.data;
};
