import axiosClient from './axiosClient';

export const createOrGetLog = (data) => axiosClient.post('/progress/log', data);
export const updateExerciseLog = (logId, exerciseLogId, data) => axiosClient.patch(`/progress/log/${logId}/exercise/${exerciseLogId}`, data);
export const getTodayLog = () => axiosClient.get('/progress/logs/today');
export const getLogs = (params) => axiosClient.get('/progress/logs', { params });
export const getProgressStats = () => axiosClient.get('/progress/stats');
export const completeDay = (logId) => axiosClient.post(`/progress/complete-day/${logId}`);
