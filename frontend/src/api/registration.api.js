import axiosClient from './axiosClient';

export const getMyWeekRegistration = (params) => axiosClient.get('/registrations/my-week', { params });
export const saveRegistration = (data) => axiosClient.post('/registrations/weekly', data);
export const getTeamRegistrations = (params) => axiosClient.get('/registrations/team', { params });
export const approveRegistration = (id, data) => axiosClient.patch(`/registrations/${id}/approve`, data);
export const rejectRegistration = (id, data) => axiosClient.patch(`/registrations/${id}/reject`, data);
export const bulkApproveRegistrations = (data) => axiosClient.post('/registrations/bulk-approve', data);
