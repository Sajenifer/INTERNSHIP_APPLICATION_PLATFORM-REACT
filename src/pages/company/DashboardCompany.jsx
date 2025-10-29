import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { internshipService } from '../../services/internshipService';
import { applicationService } from '../../services/applicationService';
import Card from '../../components/Card';
import ApplicationsModal from '../../components/ApplicationsModal';


const DashboardCompany = () => {
  const { user } = useAuth();
  const [internships, setInternships] = useState([]);
  const [totalApplications, setTotalApplications] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showApplicationsModal, setShowApplicationsModal] = useState(false);
  const [selectedInternshipId, setSelectedInternshipId] = useState(null);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [internshipsData, applicationsData] = await Promise.all([
        internshipService.getByCompany(),
        Promise.all(
          (await internshipService.getByCompany()).map(async (internship) => {
            try {
              const applications = await applicationService.getByInternship(internship._id);
              return applications.length;
            } catch {
              return 0;
            }
          })
        )
      ]);

      setInternships(internshipsData);
      setTotalApplications(applicationsData.reduce((sum, count) => sum + count, 0));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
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
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Welcome back, {user?.name}!
              </h1>
              <p className="text-gray-600 mt-2">
                Here's an overview of your internship postings and applications
              </p>
            </div>
            <button
              onClick={() => setShowApplicationsModal(true)}
              className="btn-primary"
            >
              View Applications
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {internships.length}
              </div>
              <div className="text-sm text-gray-600">Total Internships</div>
            </div>
          </Card>

          <Card>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {internships.filter(internship => internship.status === 'published').length}
              </div>
              <div className="text-sm text-gray-600">Active Internships</div>
            </div>
          </Card>

          <Card>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">
                {totalApplications}
              </div>
              <div className="text-sm text-gray-600">Total Applications</div>
            </div>
          </Card>

          <Card>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {internships.filter(internship => internship.status === 'draft').length}
              </div>
              <div className="text-sm text-gray-600">Draft Internships</div>
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <Link
                to="/company/internships/new"
                className="block w-full btn-primary text-center"
              >
                Post New Internship
              </Link>
              <Link
                to="/company/internships"
                className="block w-full btn-secondary text-center"
              >
                Manage Internships
              </Link>
              <Link
                to="/company/accepted-students"
                className="block w-full btn-secondary text-center"
              >
                Accepted Students
              </Link>
            </div>
          </Card>

          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
            {internships.length > 0 ? (
              <div className="space-y-3">
                {internships.slice(0, 3).map((internship) => (
                  <div key={internship._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{internship.title}</p>
                      <p className="text-sm text-gray-600">{internship.location}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(internship.status)}`}>
                      {internship.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">
                No internships posted yet. Start by creating your first internship!
              </p>
            )}
          </Card>
        </div>

        {/* Recent Internships */}
        <Card>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Recent Internships</h3>
            <Link to="/company/internships" className="text-blue-600 hover:text-blue-700 font-medium">
              View All
            </Link>
          </div>

          {internships.length > 0 ? (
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
                  {internships.slice(0, 5).map((internship) => (
                    <tr key={internship._id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {internship.title}
                        </div>
                        <div className="text-sm text-gray-500">
                          Posted {new Date(internship.createdAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{internship.location}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900"> {internship.durationWeeks >= 4 ? `${Math.round(internship.durationWeeks / 4)} months` : `${internship.durationWeeks} weeks`}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(internship.status)}`}>
                          {internship.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          <span className="text-gray-500">{Array.isArray(internship.applicants) ? internship.applicants.length : 0}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-3">
                          <button
                            className="text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() => {
                              setShowApplicationsModal(true);
                              setSelectedInternshipId(internship._id);
                            }}
                          >
                            View Apps
                          </button>
                          {/* Publish/Close/Freeze Action Button */}
                          <button
                            disabled={
                              internship.status === "closed" || actionLoadingId === internship._id
                            }
                            onClick={() =>
                              internship.status !== "closed" && handleStatusAction(internship)
                            }
                            className={`px-3 py-1 rounded-lg border text-xs font-medium transition-colors
    ${internship.status === "draft"
                                ? "bg-green-100 text-green-800 border-green-200 hover:bg-green-200 cursor-pointer"
                                : internship.status === "published"
                                  ? "bg-red-100 text-red-800 border-red-200 hover:bg-red-200 cursor-pointer"
                                  : "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                              }`}
                          >
                            {actionLoadingId === internship._id
                              ? "Please wait…"
                              : internship.status === "draft"
                                ? "Publish"
                                : internship.status === "published"
                                  ? "Close"
                                  : "Closed"}
                          </button>

                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-4">No internships posted yet</p>
              <Link to="/company/internships/new" className="btn-primary">
                Post Your First Internship
              </Link>
            </div>
          )}
        </Card>

        {/* Applications Modal */}
        <ApplicationsModal
          isOpen={showApplicationsModal}
          onClose={() => setShowApplicationsModal(false)}
          selectedInternshipId={selectedInternshipId}
        />
      </div>
    </div>
  );
};

export default DashboardCompany;
