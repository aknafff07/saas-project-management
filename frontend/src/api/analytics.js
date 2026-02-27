import axiosInstance from './axios';

export const getDashboardStats = async () => {
  const response = await axiosInstance.get('/analytics');
  return response.data.data;
};