import axiosInstance from './axios';

// Fungsi untuk Register
export const registerAPI = async (userData) => {
  const response = await axiosInstance.post('/auth/register', userData);
  return response.data;
};

// Fungsi untuk Login
export const loginAPI = async (credentials) => {
  const response = await axiosInstance.post('/auth/login', credentials);
  return response.data;
};