import axiosClient from './axiosClient';

export const getDashboardStats = (params) => axiosClient.get('/reports/dashboard', { params });
export const getAttendanceReport = (params) => axiosClient.get('/reports/attendance', { params });
export const exportAttendanceReport = (params) => axiosClient.get('/reports/attendance/export', { 
  params, 
  responseType: 'blob' 
});
