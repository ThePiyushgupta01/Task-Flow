import api from '../utils/api';

export const getTasks = async ({ boardId, page = 1, limit = 50, search = '', priority = '', sortBy = '' }) => {
  const queryParams = new URLSearchParams({ boardId, page, limit });
  if (search) queryParams.append('search', search);
  if (priority) queryParams.append('priority', priority);
  if (sortBy) queryParams.append('sortBy', sortBy);

  const response = await api.get(`/tasks?${queryParams.toString()}`);
  return response.data;
};

export const createTask = async (taskData) => {
  const response = await api.post('/tasks', taskData);
  return response.data;
};

export const updateTask = async ({ id, ...taskData }) => {
  const response = await api.put(`/tasks/${id}`, taskData);
  return response.data;
};

export const deleteTask = async (id) => {
  const response = await api.delete(`/tasks/${id}`);
  return response.data;
};
