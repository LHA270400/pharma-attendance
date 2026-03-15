import axiosClient from './axiosClient';

export const getEmployees = (params) => axiosClient.get('/employees', { params });
export const createEmployee = (data) => axiosClient.post('/employees', data);
export const updateEmployee = (id, data) => axiosClient.put(`/employees/${id}`, data);
export const deactivateEmployee = (id) => axiosClient.patch(`/employees/${id}/deactivate`);
export const importEmployees = (data) => axiosClient.post('/employees/import', data, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
export const getImportTemplate = () => axiosClient.get('/employees/import/template', { responseType: 'blob' });
