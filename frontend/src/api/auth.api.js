import axiosClient from './axiosClient';

export const login = (data) => axiosClient.post('/auth/login', data);
export const logout = () => axiosClient.post('/auth/logout');
export const getMe = () => axiosClient.get('/auth/me');
export const changePassword = (data) => axiosClient.post('/auth/change-password', data);
export const setupPassword = (data) => axiosClient.post('/auth/setup-password', data);
