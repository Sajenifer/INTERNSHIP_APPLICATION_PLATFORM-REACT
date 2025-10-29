import api from './api';

export const authService = {
  // Login user
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  // Register user
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  // Get user profile
  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  },

  // Update profile
  updateProfile: async (profileData) => {
    const response = await api.put('/auth/profile', profileData);
    return response.data;
  }
  ,
  // Sign in with Google ID token
  googleSignIn: async (id_token, role) => {
    const payload = { id_token };
    if (role) payload.role = role;
    const response = await api.post('/auth/google', payload);
    return response.data;
  }
  ,
  // Request password reset (sends email)
  forgot: async (email) => {
    const response = await api.post('/auth/forgot', { email });
    return response.data;
  },

  // Verify reset token (optional)
  verifyResetToken: async (token) => {
    const response = await api.get(`/auth/reset/${token}`);
    return response.data;
  },

  // Reset password using token
  resetPassword: async (token, password) => {
    try {
      const response = await api.post(`/auth/reset/${token}`, { password });
      return response.data;
    } catch (err) {
      // Re-throw with the server response attached for better error messages in UI
      const enhanced = new Error(err.message || 'Reset failed');
      enhanced.response = err.response;
      throw enhanced;
    }
  }
};
