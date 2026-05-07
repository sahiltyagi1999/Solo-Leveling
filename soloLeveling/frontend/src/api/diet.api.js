import axiosClient from './axiosClient';

export const getDietPlans = (params) => axiosClient.get('/diet', { params });
export const getDietPlanById = (id) => axiosClient.get(`/diet/${id}`);
