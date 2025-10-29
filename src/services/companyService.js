import api from './api';

export const companyService = {
  // Get all companies
  getAll: async () => {
    const response = await api.get('/admin/companies');
    return response.data;
  },

  // Update company status (approve/reject)
  updateStatus: async (companyId, status, rejectionReason = null) => {
    const data = { status };
    if (rejectionReason) {
      data.rejectionReason = rejectionReason;
    }
    const response = await api.patch(`/admin/companies/${companyId}/${status}`, data);
    return response.data;
  },

  // Get company details
  getById: async (companyId) => {
    const response = await api.get(`/admin/companies/${companyId}`);
    return response.data;
  },

  // Delete company
  delete: async (companyId) => {
    const response = await api.delete(`/admin/companies/${companyId}`);
    return response.data;
  }
};