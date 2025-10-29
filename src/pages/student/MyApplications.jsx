import React, { useState, useEffect } from 'react';
import { applicationService } from '../../services/applicationService';
import Card from '../../components/Card';

const MyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchApplications();
  }, []);

  console.log('Applications data in MyApplications:', applications); // Debug log

  const fetchApplications = async () => {
    try {
      const data = await applicationService.getMyApplications();
      setApplications(data);
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'applied':
        return 'bg-blue-100 text-blue-800';
      case 'accepted':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'applied':
        return '📝';
      case 'accepted':
        return '🎉';
      case 'rejected':
        return '❌';
      default:
        return '📋';
    }
  };

  const filteredApplications = applications.filter(app => {
    if (filter === 'all') return true;
    return app.status === filter;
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Applications</h1>
          <p className="text-gray-600 mt-2">
            Track the status of your internship applications
          </p>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {applications.length}
              </div>
              <div className="text-sm text-gray-600">Total Applications</div>
            </div>
          </Card>

          <Card>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
 {applications.filter(app => app.status !== 'accept' && app.status !== 'rejected').length}              </div>
              <div className="text-sm text-gray-600">Under Review</div>
            </div>
          </Card>

          <Card>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {applications.filter(app => app.status === 'accept').length}
              </div>
              <div className="text-sm text-gray-600">Accepted</div>
            </div>
          </Card>
        </div>

        {/* Filter Tabs */}
        <div className="mb-6">
          <div className="flex flex-wrap gap-2">
            {['all', 'applied','accept', 'rejected'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-xl font-medium transition-colors duration-200 ${
                  filter === status
                    ? 'bg-blue-600 text-black'
                    : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
                {status !== 'all' && (
                  <span className="ml-2 px-2 py-1 bg-white bg-opacity-20 rounded-full text-xs">
                    {applications.filter(app => app.status === status).length}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Applications List */}
        {filteredApplications.length > 0 ? (
          <div className="space-y-6">
            {filteredApplications.map((application) => (
              <Card key={application._id} className="hover:shadow-lg transition-shadow duration-200">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex-1 mb-4 lg:mb-0">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-1">
                          {application.internship?.title || 'Internship Title'}
                        </h3>
                        <p className="text-blue-600 font-medium">
                          {application.internship?.company?.companyName || 'Company Name'}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-2xl">{getStatusIcon(application.status)}</span>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(application.status)}`}>
                          {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600 mb-3">
                      <div>
                        <span className="font-medium">Location:</span> {application.internship?.location || 'N/A'}
                      </div>
                      <div>
                        <span className="font-medium">Duration:</span> {application.internship?.durationWeeks || 'N/A'}
                      </div>
                      <div>
                        <span className="font-medium">Stipend:</span> ${application.internship?.stipend || 'N/A'}/month
                      </div>
                    </div>

                    {application.coverLetter && (
                      <div className="mb-3">
                        <p className="text-sm text-gray-700">
                          <span className="font-medium">Cover Letter:</span> {application.coverLetter}
                        </p>
                      </div>
                    )}

                    <div className="text-sm text-gray-500">
                      Applied on {new Date(application.createdAt).toLocaleDateString()}
                      {application.updatedAt !== application.createdAt && (
                        <span className="ml-2">
                          • Updated {new Date(application.updatedAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* <div className="flex flex-col space-y-2 lg:ml-6">
                    <button className="btn-secondary text-sm">
                      View Details
                    </button>
                    {application.status === 'applied' && (
                      <button className="btn-danger text-sm">
                        Withdraw
                      </button>
                    )}
                  </div> */}
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="text-center py-12">
            <div className="text-gray-500 mb-4">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {filter === 'all' ? 'No applications yet' : `No ${filter} applications`}
            </h3>
            <p className="text-gray-500 mb-4">
              {filter === 'all' 
                ? 'Start applying for internships to see them here.'
                : `You don't have any ${filter} applications at the moment.`
              }
            </p>
            {filter === 'all' && (
              <a href="/student/internships" className="btn-primary">
                Browse Internships
              </a>
            )}
          </Card>
        )}
      </div>
    </div>
  );
};

export default MyApplications;
