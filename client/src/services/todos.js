import api from '../api.js';

export const listTodos = async ({ page, limit, status }) => {
  const params = { page, limit };
  if (status) params.status = status;
  const { data } = await api.get('/todos', { params });
  return data;
};

export const createTodo = async (payload) => {
  const { data } = await api.post('/todos', payload);
  return data;
};

export const updateTodo = async (id, payload) => {
  const { data } = await api.put(`/todos/${id}`, payload);
  return data;
};

export const deleteTodo = async (id) => {
  await api.delete(`/todos/${id}`);
};
