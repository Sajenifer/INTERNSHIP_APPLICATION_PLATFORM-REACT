import api from './api';

export const profileService = {
  // Get student profile
  getProfile: async () => {
    const response = await api.get('/profile/me');
    return response.data;
  },

  // Update student profile (includes resume upload)
  updateProfile: async (formData) => {
    const response = await api.patch('/profile', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }
};
