import axiosClient from './axiosClient';

export const getPlans = (params) => axiosClient.get('/plans', { params });
export const getPlanById = (id) => axiosClient.get(`/plans/${id}`);
export const getPlanDay = (id, week, day) => axiosClient.get(`/plans/${id}/day/${week}/${day}`);
