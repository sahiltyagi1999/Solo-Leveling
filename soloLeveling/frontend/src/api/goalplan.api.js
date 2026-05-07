import axiosClient from './axiosClient';

export const getGoalPlans = (params) => axiosClient.get('/goal-plans', { params });
export const getGoalPlanById = (id) => axiosClient.get(`/goal-plans/${id}`);
export const getGoalTypes = () => axiosClient.get('/goal-plans/types');
