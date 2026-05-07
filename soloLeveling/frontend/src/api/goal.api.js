import axiosClient from './axiosClient';

export const getGoals = () => axiosClient.get('/goals');
export const createGoal = (data) => axiosClient.post('/goals', data);
export const updateGoal = (id, data) => axiosClient.put(`/goals/${id}`, data);
export const deleteGoal = (id) => axiosClient.delete(`/goals/${id}`);
