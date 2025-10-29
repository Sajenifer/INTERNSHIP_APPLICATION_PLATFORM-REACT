import React, { useState, useEffect, useMemo } from 'react';
import { internshipService } from '../services/internshipService';
import { applicationService } from '../services/applicationService';

const ApplicationsModal = ({ isOpen, onClose, selectedInternshipId }) => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState({});
  const [selectedInternship, setSelectedInternship] = useState(null);
  // selectedInternshipTitle is used for the dropdown filter which groups by title
  const [selectedInternshipTitle, setSelectedInternshipTitle] = useState(null);
  
  // Update selectedInternship when selectedInternshipId prop changes
  useEffect(() => {
    setSelectedInternship(selectedInternshipId);
    // reset title filter when parent sends an explicit internship id
    if (selectedInternshipId) {
      // try to derive the title from already loaded applications
      const found = applications.find(a => a.internship?._id === selectedInternshipId);
      if (found) setSelectedInternshipTitle(found.internship.title || null);
      else setSelectedInternshipTitle(null);
    }
  }, [selectedInternshipId, applications]);
  
  useEffect(() => {
    if (isOpen) {
      fetchAllApplications();
    }
  }, [isOpen]);

  const fetchAllApplications = async () => {
    setLoading(true);
    try {
      // Get all company internships
      const internships = await internshipService.getByCompany();
      
      // Fetch applications for each internship
      const applicationsData = [];
      for (const internship of internships) {
        try {
          const internshipApplications = await applicationService.getByInternship(internship._id);
          // Add internship info to each application
          const applicationsWithInternship = internshipApplications.map(app => ({
            ...app,
            internship: {
              _id: internship._id,
              title: internship.title,
              location: internship.location,
              durationWeeks: internship.durationWeeks,
              stipend: internship.stipend,
              // include company object if present so components can render companyName
              company: internship.company || null
            }
          }));
          applicationsData.push(...applicationsWithInternship);
        } catch (error) {
          console.error(`Error fetching applications for internship ${internship._id}:`, error);
        }
      }
      
      // Remove duplicates based on application ID
      const uniqueApplications = applicationsData.filter((application, index, self) => 
        index === self.findIndex(app => app._id === application._id)
      );
      
      setApplications(uniqueApplications);
      // If parent provided a selected internship id, set the title filter when possible
      if (selectedInternshipId) {
        const f = uniqueApplications.find(a => a.internship?._id === selectedInternshipId);
        if (f) setSelectedInternshipTitle(f.internship.title || null);
      }
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'accepted':
      case 'approved':
      case 'accept':
        return 'bg-green-100 text-green-800';
      case 'rejected':
      case 'declined':
      case 'reject':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };



  const handleUpdateStatus = async (applicationId, newStatus) => {
    if (!applicationId) return;
    const confirmMsg = `Are you sure you want to ${newStatus.toLowerCase()} this application?`;
    if (!window.confirm(confirmMsg)) return;

    try {
      setActionLoading(prev => ({ ...prev, [applicationId]: true }));
      await applicationService.updateStatus(applicationId, newStatus);

      // Update local state
      setApplications(prev => prev.map(app => app._id === applicationId ? { ...app, status: newStatus } : app));

      // Optional: if you want to remove accepted/rejected from the list, filter instead
      // setApplications(prev => prev.filter(app => app._id !== applicationId));

      // Feedback
      alert(`Application ${newStatus}`);
    } catch (error) {
      console.error(`Failed to update application ${applicationId} status:`, error);
      const msg = error?.message || error?.response?.data?.message || 'Failed to update application status. Please try again.';
      // If forbidden, show explicit message
      if (error?.status === 403 || error?.response?.status === 403) {
        alert(`Action forbidden: ${msg}`);
      } else {
        alert(msg);
      }
    } finally {
      setActionLoading(prev => ({ ...prev, [applicationId]: false }));
    }
  };

  // Filter by title (if selected) otherwise fall back to filtering by selectedInternship id if provided
  const filteredApplications = selectedInternshipTitle
    ? applications.filter(app => (app.internship?.title || '') === selectedInternshipTitle)
    : selectedInternship
      ? applications.filter(app => app.internship._id === selectedInternship)
      : applications;

  // Group internships by title and count occurrences so the dropdown shows unique titles with counts
  const internshipGroups = useMemo(() => {
    const map = new Map();
    for (const app of applications) {
      const title = app.internship?.title || 'Untitled';
      const entry = map.get(title);
      if (entry) entry.count += 1;
      else map.set(title, { title, count: 1 });
    }
    return Array.from(map.values());
  }, [applications]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-xl">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                All Applications
              </h2>
              <p className="text-gray-600">
                View all student applications for your internships
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl font-bold ml-4"
            >
              ×
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-4">
            <label className="text-sm font-medium text-gray-700">Filter by Internship:</label>
            <select
              value={selectedInternshipTitle || ''}
              onChange={(e) => {
                const val = e.target.value || null;
                setSelectedInternshipTitle(val);
                // clear id-based filter when title selected
                if (val) setSelectedInternship(null);
              }}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Internships ({applications.length})</option>
              {internshipGroups.map(group => (
                <option key={group.title} value={group.title}>
                  {group.title} ({group.count})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : filteredApplications.length > 0 ? (
            <div className="space-y-4">
                {filteredApplications.map((application, index) => (
                  <div key={`${application._id}-${application.internship._id}-${application.student?._id || 'unknown'}-${index}`} className="bg-gray-50 rounded-lg p-4">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {/* Student Info */}
                    <div className="lg:col-span-1">
                      <h3 className="font-semibold text-gray-900 mb-2">Student Information</h3>
                      <div className="space-y-1">
                        <p className="text-sm"><span className="font-medium">Name:</span> {application.student?.name || 'N/A'}</p>
                        <p className="text-sm"><span className="font-medium">Email:</span> {application.student?.email || 'N/A'}</p>
                        <p className="text-sm"><span className="font-medium">Phone:</span> {application.student?.phone || 'N/A'}</p>
                        {application.student?.university && (
                          <p className="text-sm"><span className="font-medium">University:</span> {application.student.university}</p>
                        )}
                      </div>
                    </div>

                    {/* Internship Info */}
                    <div className="lg:col-span-1">
                      <h3 className="font-semibold text-gray-900 mb-2">Internship Details</h3>
                      <div className="space-y-1">
                        <p className="text-sm"><span className="font-medium">Position:</span> {application.internship.title}</p>
                        <p className="text-sm"><span className="font-medium">Company:</span> {application.internship.company?.companyName || 'Company Name'}</p>
                        <p className="text-sm"><span className="font-medium">Location:</span> {application.internship.location}</p>
                        <p className="text-sm"><span className="font-medium">Duration:</span> {application.internship.durationWeeks} weeks</p>
                        <p className="text-sm"><span className="font-medium">Stipend:</span> ${application.internship.stipend}/month</p>
                      </div>
                    </div>

                    {/* Application Details */}
                    <div className="lg:col-span-1">
                      <h3 className="font-semibold text-gray-900 mb-2">Application Details</h3>
                      <div className="space-y-1">
                        <p className="text-sm"><span className="font-medium">Applied:</span> {formatDate(application.createdAt)}</p>
                        <p className="text-sm">
                          <span className="font-medium">Status:</span>
                          <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(application.status)}`}>
                            {application.status || 'Pending'}
                          </span>
                        </p>
                        {application.coverLetter && (
                          <div className="mt-2">
                            <p className="text-sm font-medium text-gray-700">Cover Letter:</p>
                            <p className="text-sm text-gray-600 bg-white p-4 rounded border" style={{ whiteSpace: 'pre-wrap' }}>
                              {application.coverLetter}
                            </p>
                          </div>
                        )}

                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-4 pt-4 border-t border-gray-200 flex justify-end space-x-2">
                    {application.resumeUrl && (
                      <button
                        onClick={() => window.open((`${import.meta.env.VITE_SERVICE_API}${application.resumeUrl}`), '_blank')}
                        className="px-3 py-1 bg-purple-100 text-purple-800 rounded-lg text-sm font-medium hover:bg-purple-200"
                      >
                        View Resume
                      </button>
                    )}
                    {(() => {
                      const status = application.status?.toLowerCase();
                      if (status === 'accept' || status === 'accepted') {
                        // Show only Reject button
                        return (
                          <button
                            onClick={() => handleUpdateStatus(application._id, 'reject')}
                            disabled={actionLoading[application._id]}
                            className={`px-3 py-1 rounded-lg text-sm font-medium ${actionLoading[application._id] ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : 'bg-red-100 text-red-800 hover:bg-red-200'}`}
                          >
                            {actionLoading[application._id] ? 'Processing...' : 'Reject'}
                          </button>
                        );
                      } else if (status === 'reject' || status === 'rejected') {
                        // Show only Accept button
                        return (
                          <button
                            onClick={() => handleUpdateStatus(application._id, 'accept')}
                            disabled={actionLoading[application._id]}
                            className={`px-3 py-1 rounded-lg text-sm font-medium ${actionLoading[application._id] ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : 'bg-green-100 text-green-800 hover:bg-green-200'}`}
                          >
                            {actionLoading[application._id] ? 'Processing...' : 'Accept'}
                          </button>
                        );
                      } else {
                        // Show both buttons for pending status
                        return (
                          <>
                            <button
                              onClick={() => handleUpdateStatus(application._id, 'accept')}
                              disabled={actionLoading[application._id]}
                              className={`px-3 py-1 rounded-lg text-sm font-medium ${actionLoading[application._id] ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : 'bg-green-100 text-green-800 hover:bg-green-200'}`}
                            >
                              {actionLoading[application._id] ? 'Processing...' : 'Accept'}
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(application._id, 'reject')}
                              disabled={actionLoading[application._id]}
                              className={`px-3 py-1 rounded-lg text-sm font-medium ${actionLoading[application._id] ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : 'bg-red-100 text-red-800 hover:bg-red-200'}`}
                            >
                              {actionLoading[application._id] ? 'Processing...' : 'Reject'}
                            </button>
                          </>
                        );
                      }
                    })()}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-gray-500 mb-4">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No applications found</h3>
              <p className="text-gray-500">
                {selectedInternship ? 'No applications for this internship yet.' : 'No students have applied to your internships yet.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApplicationsModal;
