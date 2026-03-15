import axiosClient from './axiosClient';

export const getShifts = () => axiosClient.get('/shifts');
export const createShift = (data) => axiosClient.post('/shifts', data);
export const updateShift = (id, data) => axiosClient.put(`/shifts/${id}`, data);
export const toggleShift = (id) => axiosClient.patch(`/shifts/${id}/toggle`);
