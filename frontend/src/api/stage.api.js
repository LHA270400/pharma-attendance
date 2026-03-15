import axiosClient from './axiosClient';

export const getStages = () => axiosClient.get('/stages');
export const createStage = (data) => axiosClient.post('/stages', data);
export const updateStage = (id, data) => axiosClient.put(`/stages/${id}`, data);
export const toggleStage = (id) => axiosClient.patch(`/stages/${id}/toggle`);
export const getStagesCapacity = (params) => axiosClient.get('/stages/capacity', { params });
