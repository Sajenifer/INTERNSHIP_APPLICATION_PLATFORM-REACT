import React, { useState, useEffect } from 'react';
import Card from '../../components/Card';
import { applicationService } from '../../services/applicationService';

const AcceptedStudents = () => {
  const [acceptedApplications, setAcceptedApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAcceptedApplications();
  }, []);

  const fetchAcceptedApplications = async () => {
    try {
      // Fetch applications with status 'accept' for the company
      const data = await applicationService.getAcceptedApplicationsForCompany();
      setAcceptedApplications(data);
    } catch (error) {
      console.error('Error fetching accepted applications:', error);
    } finally {
      setLoading(false);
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
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Accepted Students</h1>
        {acceptedApplications.length > 0 ? (
          <div className="space-y-6">
            {acceptedApplications.map((application) => (
              <Card key={application._id} className="hover:shadow-lg transition-shadow duration-200">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex-1 mb-4 lg:mb-0">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-1">
                          {application.student?.name || 'Student Name'}
                        </h3>
                        <p className="text-blue-600 font-medium">
                          Internship: {application.internship?.title || 'Internship Title'}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-2xl">🎉</span>
                        <span className="px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                          Accepted
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600 mb-3">
                      <div>
                        <span className="font-medium">Email:</span> {application.student?.email || 'N/A'}
                      </div>
                      <div>
                        <span className="font-medium">Applied On:</span> {new Date(application.createdAt).toLocaleDateString()}
                      </div>
                      <div>
                        <span className="font-medium">Location:</span> {application.student?.location || 'N/A'}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500">No accepted students found.</p>
        )}
      </div>
    </div>
  );
};

export default AcceptedStudents;
