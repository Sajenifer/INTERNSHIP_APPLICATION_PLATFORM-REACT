import api from './api';
import { internshipService } from './internshipService';

export const applicationService = {
  // Apply for an internship
  apply: async (internshipId, applicationData) => {
    // Primary: try the existing PUT route
    try {
      const response = await api.put(`/applications/${internshipId}`, applicationData);
      return response.data;
    } catch (err) {
      // If not found or method not allowed, try common alternative endpoints
      const status = err?.response?.status;
      if (status === 404 || status === 405) {
        try {
          // Common pattern: POST /applications with internshipId in body
          const resp = await api.post('/applications', { internshipId, ...applicationData });
          return resp.data;
        } catch (err2) {
          void err2;
          // Try another common alternative: POST /applications/:internshipId
          try {
            const resp2 = await api.post(`/applications/${internshipId}`, applicationData);
            return resp2.data;
          } catch (err3) {
            void err3;
            // All attempts failed, throw original error for caller to handle
            throw err;
          }
        }
      }
      // Other errors: rethrow
      throw err;
    }
  },

  // Get student's applications
  getMyApplications: async () => {
    const response = await api.get('/applications/me');
    return response.data;
  },

  // Get applications for a specific internship (company only)
  getByInternship: async (internshipId) => {
    const response = await api.get(`/applications/company/${internshipId}`);
    return response.data;
  },

  // Update application status (company only)
  updateStatus: async (applicationId, status) => {
    try {
      const response = await api.put(`/applications/${applicationId}/status`, { status });
      return response.data;
    } catch (err) {
      const statusCode = err?.response?.status;
      // If endpoint not found or method not allowed, try common alternatives
      if (statusCode === 404 || statusCode === 405) {
        try {
          const resp = await api.patch(`/applications/${applicationId}/status`, { status });
          return resp.data;
        } catch (err2) {
          void err2;
          try {
            const resp2 = await api.post(`/applications/${applicationId}/status`, { status });
            return resp2.data;
          } catch (err3) {
            void err3;
            // fall through to rethrow below
          }
        }
      }

      // Enrich error with server message for the UI
      const message = err?.response?.data?.message || err.message || 'Failed to update application status';
      const e = new Error(message);
      e.status = statusCode;
      throw e;
    }
  },

  // Get application by ID
  getById: async (applicationId) => {
    const response = await api.get(`/applications/${applicationId}`);
    return response.data;
  },

  // Get accepted applications for company
  // Tries the dedicated backend endpoint first; if that fails (404/500),
  // fall back to fetching internships for the company and aggregating their applications,
  // then filter by accepted/approved status.
  getAcceptedApplicationsForCompany: async () => {
    try {
      console.log('Fetching accepted applications for company via /applications/company/accepted...');
      const response = await api.get('/applications/company/accepted');
      return response.data;
    } catch (err) {
      console.warn('/applications/company/accepted failed, falling back to aggregating applications per internship', err?.response?.status);
      // Fallback: aggregate applications from each internship belonging to the company
      try {
        const internships = await internshipService.getByCompany();
        const applications = [];
        for (const internship of internships) {
          try {
            const resp = await api.get(`/applications/company/${internship._id}`);
            if (Array.isArray(resp.data)) {
              applications.push(...resp.data.map(a => ({ ...a, internship: { _id: internship._id, title: internship.title } })));
            }
          } catch (innerErr) {
            console.error(`Failed to fetch applications for internship ${internship._id}`, innerErr?.response?.status || innerErr);
          }
        }

        // Filter accepted/approved statuses (case-insensitive)
        const accepted = applications.filter(a => {
          const s = (a.status || '').toString().toLowerCase();
          return s === 'accepted' || s === 'approved' || s === 'accept';
        });
        return accepted;
      } catch (fallbackErr) {
        // If fallback also fails, rethrow original error for higher-level handling
        console.error('Fallback aggregation failed', fallbackErr);
        throw err;
      }
    }
  }
};
