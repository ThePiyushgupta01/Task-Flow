import api from '../utils/api';

export const suggestEstimate = async (taskData) => {
  const response = await api.post('/ai/suggest', taskData);
  return response.data;
};
