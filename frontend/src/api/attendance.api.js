import axiosClient from './axiosClient';

export const getTodayAttendance = (params) => axiosClient.get('/attendance/today', { params });
export const checkIn = (registrationId, data) => axiosClient.post(`/attendance/${registrationId}/checkin`, data);
export const checkOut = (registrationId, data) => axiosClient.post(`/attendance/${registrationId}/checkout`, data);
export const undoCheckIn = (registrationId) => axiosClient.post(`/attendance/${registrationId}/undo-checkin`);
export const markAbsent = (registrationId, data) => axiosClient.post(`/attendance/${registrationId}/mark-absent`, data);
export const bulkCheckIn = (data) => axiosClient.post('/attendance/bulk-checkin', data);
export const addManualAttendance = (data) => axiosClient.post('/attendance/manual', data);
