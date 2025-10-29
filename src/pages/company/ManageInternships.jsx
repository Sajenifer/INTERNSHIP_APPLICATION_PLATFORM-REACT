import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { internshipService } from '../../services/internshipService';
import { applicationService } from '../../services/applicationService';
import Card from '../../components/Card';
import ApplicationsModal from '../../components/ApplicationsModal';

const ManageInternships = () => {
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, published, draft, closed
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [showApplicationsModal, setShowApplicationsModal] = useState(false);
  const [selectedInternshipId, setSelectedInternshipId] = useState(null);
  const [applicationCounts, setApplicationCounts] = useState({});

  useEffect(() => {
    fetchInternships();
  }, []);

  const fetchInternships = async () => {
    try {
      setLoading(true);
      const data = await internshipService.getByCompany();
      setInternships(data);

      // Fetch application counts for each internship.
      // Prefer using `internship.applicants` if the backend included it (cheaper and consistent with DashboardCompany),
      // otherwise fall back to fetching applications for that internship.
      const counts = {};
      await Promise.all(
        data.map(async (internship) => {
          try {
            if (Array.isArray(internship.applicants)) {
              counts[internship._id] = internship.applicants.length;
            } else {
              const applications = await applicationService.getByInternship(internship._id);
              counts[internship._id] = Array.isArray(applications) ? applications.length : 0;
            }
          } catch (e) {
            console.error(`Failed to fetch applications for internship ${internship._id}:`, e?.response?.status || e);
            counts[internship._id] = 0;
          }
        })
      );
      setApplicationCounts(counts);
    } catch (error) {
      console.error('Error fetching internships:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'published':
        return 'bg-green-100 text-green-800';
      case 'closed':
        return 'bg-red-100 text-red-800';
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  const getNextStatus = (status) => {
    if (status === 'draft') return 'published';
    if (status === 'published') return 'closed';
    return 'closed';
  };

  const getActionButtonStyle = (status) => {
    switch (status) {
      case 'draft':
        return 'bg-green-100 text-green-800 border-green-200 hover:bg-green-200';
      case 'published':
        return 'bg-red-100 text-red-800 border-red-200 hover:bg-red-200';
      default:
        return 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed';
    }
  };

  const handleStatusAction = async (internship) => {
    if (internship.status === 'closed') return;
    const nextStatus = getNextStatus(internship.status);
    
    try {
      setActionLoadingId(internship._id);
      await internshipService.update(internship._id, { status: nextStatus });
      setInternships((prev) => prev.map((i) => (
        i._id === internship._id ? { ...i, status: nextStatus } : i
      )));
    } catch (error) {
      console.error('Failed to update internship status:', error);
    } finally {
      setActionLoadingId(null);
    }
  };

  // const handleDelete = async (internshipId) => {
  //   if (!window.confirm('Are you sure you want to delete this internship?')) return;
  //
  //   try {
  //     setActionLoadingId(internshipId);
  //     await internshipService.delete(internshipId);
  //     setInternships((prev) => prev.filter((i) => i._id !== internshipId));
  //   } catch (error) {
  //     console.error('Failed to delete internship:', error);
  //   } finally {
  //     setActionLoadingId(null);
  //   }
  // };

  const filteredInternships = internships.filter((internship) => {
    if (filter === 'all') return true;
    return internship.status === filter;
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Manage Internships</h1>
            <p className="text-gray-600 mt-2">
              View and manage all your internship postings
            </p>
          </div>
          <Link to="/company/internships/new" className="btn-primary">
            Post New Internship
          </Link>
        </div>

        {/* Filters */}
        <Card className="mb-8">
          <div className="flex items-center space-x-4">
            <span className="text-gray-700 font-medium">Filter by status:</span>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-lg border-gray-300 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Internships</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </Card>

        {/* Internships List */}
        <Card>
          {filteredInternships.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Internship
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Location
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Duration
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Applications
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredInternships.map((internship) => (
                    <tr key={internship._id}>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">
                          {internship.title}
                        </div>
                        <div className="text-sm text-gray-500">
                          Posted {new Date(internship.createdAt).toLocaleDateString()}
                        </div>
                        <div className="text-sm text-gray-500">
                          Stipend: ₹{internship.stipend}/month
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{internship.location}</div>
                        <div className="text-sm text-gray-500">{internship.workType}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{internship.durationWeeks} weeks</div>
                        <div className="text-sm text-gray-500">
                          Starts: {new Date(internship.startDate).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(internship.status)}`}>
                          {internship.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => {
                            setSelectedInternshipId(internship._id);
                            setShowApplicationsModal(true);
                          }}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          {applicationCounts[internship._id] || 0} Applications
                        </button>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-3">
                          {/* <Link
                            to={`/company/internships/edit/${internship._id}`}
                            className="text-indigo-600 hover:text-indigo-800"
                          >
                            Edit
                          </Link> */}
                          <button
                            disabled={
                              internship.status === "closed" || actionLoadingId === internship._id
                            }
                            onClick={() => handleStatusAction(internship)}
                            className={`px-3 py-1 rounded-lg border text-xs font-medium transition-colors ${getActionButtonStyle(internship.status)}`}
                          >
                            {actionLoadingId === internship._id
                              ? "Please wait…"
                              : internship.status === "draft"
                                ? "Publish"
                                : internship.status === "published"
                                  ? "Close"
                                  : "Closed"}
                          </button>
                          {/* <button
                            onClick={() => handleDelete(internship._id)}
                            disabled={actionLoadingId === internship._id}
                            className="text-red-600 hover:text-red-800"
                          >
                            Delete
                          </button> */}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-gray-500 mb-4">
                {filter === 'all'
                  ? 'No internships found. Start by creating your first internship!'
                  : `No internships with ${filter} status.`}
              </div>
              <Link to="/company/internships/new" className="btn-primary inline-flex">
                Post New Internship
              </Link>
            </div>
          )}
        </Card>

        {/* Applications Modal */}
        <ApplicationsModal
          isOpen={showApplicationsModal}
          onClose={() => {
            setShowApplicationsModal(false);
            setSelectedInternshipId(null);
          }}
          selectedInternshipId={selectedInternshipId}
        />
      </div>
    </div>
  );
};

export default ManageInternships;