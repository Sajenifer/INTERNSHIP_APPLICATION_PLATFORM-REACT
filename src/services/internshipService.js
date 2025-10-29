import api from './api';

export const internshipService = {
  // Get all internships (public)
  getAll: async (filters = {}) => {
    const response = await api.get('/internships', { params: filters });
    return response.data;
  },

  // Get internship by ID
  getById: async (id) => {
    const response = await api.get(`/internships/${id}`);
    return response.data;
  },

  // Create new internship (company only)
  create: async (internshipData) => {
    const response = await api.post('/internships', internshipData);
    return response.data;
  },

  // Update internship (company only)
  update: async (id, internshipData) => {
    const response = await api.patch(`/internships/${id}`, internshipData);
    return response.data;
  },

  // Delete internship (company only)
  delete: async (id) => {
    const response = await api.delete(`/internships/${id}`);
    return response.data;
  },

  // Get internships by company
  getByCompany: async () => {
    const response = await api.get('/internships/mine');
    return response.data;
  }
};
