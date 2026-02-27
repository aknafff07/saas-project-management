import axiosInstance from './axios';

// Mengambil daftar project berdasarkan workspace_id
export const getProjects = async (workspaceId) => {
  const response = await axiosInstance.get(`/workspaces/${workspaceId}/projects`);
  return response.data.data;
};

// Membuat project baru di dalam workspace tertentu
export const createProject = async ({ workspaceId, projectData }) => {
  const response = await axiosInstance.post(`/workspaces/${workspaceId}/projects`, projectData);
  return response.data.project;
};

// Memperbarui detail project
export const updateProject = async ({ id, projectData }) => {
  // Ingat, di backend endpoint-nya adalah /projects/:project_id
  const response = await axiosInstance.put(`/projects/${id}`, projectData);
  return response.data;
};

// Menghapus project
export const deleteProject = async (id) => {
  const response = await axiosInstance.delete(`/projects/${id}`);
  return response.data;
};