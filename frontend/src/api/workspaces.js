import axiosInstance from './axios';

// Mengambil daftar workspace
export const getWorkspaces = async () => {
  const response = await axiosInstance.get('/workspaces');
  // Backend kita mengembalikan format: { data: [...] }
  return response.data.data; 
};

// Membuat workspace baru
export const createWorkspace = async (name) => {
  const response = await axiosInstance.post('/workspaces', { name });
  return response.data.workspace;
};

// Memperbarui nama workspace
export const updateWorkspace = async ({ id, name }) => {
  const response = await axiosInstance.put(`/workspaces/${id}`, { name });
  return response.data;
};

// Menghapus workspace
export const deleteWorkspace = async (id) => {
  const response = await axiosInstance.delete(`/workspaces/${id}`);
  return response.data;
};