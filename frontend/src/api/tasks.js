import axiosInstance from './axios';

// Mengambil daftar task berdasarkan project_id
export const getTasks = async (projectId) => {
  const response = await axiosInstance.get(`/projects/${projectId}/tasks`);
  return response.data.data;
};

// Membuat task baru
export const createTask = async ({ projectId, taskData }) => {
  const response = await axiosInstance.post(`/projects/${projectId}/tasks`, taskData);
  return response.data.task;
};

// Memperbarui status task (untuk drag & drop)
export const updateTaskStatus = async ({ taskId, status }) => {
  const response = await axiosInstance.patch(`/tasks/${taskId}/status`, { status });
  return response.data;
};

// Memperbarui detail task (Judul, Deskripsi, Due Date)
export const updateTaskDetails = async ({ taskId, taskData }) => {
  const response = await axiosInstance.put(`/tasks/${taskId}`, taskData);
  return response.data;
};

// Menghapus task
export const deleteTask = async (taskId) => {
  const response = await axiosInstance.delete(`/tasks/${taskId}`);
  return response.data;
};