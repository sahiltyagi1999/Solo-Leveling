import axiosClient from './axiosClient';

export const getProfile = () => axiosClient.get('/users/profile');
export const updateProfile = (data) => axiosClient.put('/users/profile', data);
export const updateMeasurements = (data) => axiosClient.put('/users/measurements', data);
export const getStats = () => axiosClient.get('/users/stats');
export const setActivePlan = (planId) => axiosClient.put('/users/active-plan', { planId });
export const setActiveDiet = (dietPlanId) => axiosClient.put('/users/active-diet', { dietPlanId });
export const getExerciseAlternatives = (id) => axiosClient.get(`/exercises/${id}/alternatives`);
