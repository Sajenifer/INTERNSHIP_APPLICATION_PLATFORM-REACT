import React, { useState, useEffect } from 'react';
import { companyService } from '../../services/companyService';
import Card from '../../components/Card';
import RejectModal from '../../components/RejectModal';
import CompanyDetailsModal from '../../components/CompanyDetailsModal';

const ManageCompanies = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(null);
  const [filter, setFilter] = useState('all'); // all, pending, approved, rejected
  const [rejectModal, setRejectModal] = useState({ isOpen: false, company: null });
  const [detailsModal, setDetailsModal] = useState({ isOpen: false, company: null });

  useEffect(() => {
    loadCompanies();
  }, []);

  const loadCompanies = async () => {
    try {
      const data = await companyService.getAll();
      setCompanies(data);
    } catch (error) {
      console.error('Error loading companies:', error);
      alert('Failed to load companies');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (companyId, newStatus, rejectionReason = null) => {
    setUpdatingStatus(companyId);
    try {
      await companyService.updateStatus(companyId, newStatus, rejectionReason);
      setCompanies(prev =>
        prev.map(company =>
          company._id === companyId ? { ...company, companyStatus: newStatus } : company
        )
      );
      if (rejectionReason) {
        setRejectModal({ isOpen: false, company: null });
      }
    } catch (error) {
      console.error('Error updating company status:', error);
      alert('Failed to update company status');
    } finally {
      setUpdatingStatus(null);
    }
  };

  const handleReject = (company) => {
    setRejectModal({ isOpen: true, company });
  };


  const handleRejectSubmit = async (rejectionReason) => {
    if (rejectModal.company) {
      await handleStatusUpdate(rejectModal.company._id, 'reject', rejectionReason);
    }
  };

    const getCompanyDetails = async (companyId) => {
    try {
      const companyData = await companyService.getById(companyId);
      setDetailsModal({ isOpen: true, company: companyData });
    } catch (error) {
      console.error('Error fetching company details:', error);
      alert('Failed to fetch company details');
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'pending':
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const filteredCompanies = companies.filter(company => {
    if (filter === 'all') return true;
    return company.companyStatus === filter;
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
          <h1 className="text-3xl font-bold text-gray-900">Manage Companies</h1>
          <p className="text-gray-600 mt-2">
            Review and manage company registrations
          </p>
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
              <option value="all">All Companies</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </Card>

        {/* Companies List */}
        <div className="space-y-6">
          {filteredCompanies.length > 0 ? (
            filteredCompanies.map((company) => (
              <Card key={company._id} className="overflow-hidden">
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2  w-[50%]">
                      <h3 className="text-xl font-semibold text-gray-900">
                        {company.companyName}
                      </h3>
                      <div className="space-x-4">
                        <span className="text-gray-600">
                          <span className="font-medium">Email:</span> {company.email}
                        </span>
                        {company.phone && (
                          <span className="text-gray-600">
                            <span className="font-medium">Phone:</span> {company.phone}
                          </span>
                        )}
                      </div>
                      {company.companyWebsite && (
                        <a
                          href={company.companyWebsite}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 text-sm"
                        >
                          Visit Website
                        </a>
                      )}
                      <div className="mt-2">
                        <span className="font-medium">Location:</span>
                        <span className="text-gray-600">
                          {' '}
                          {[company.city, company.state].filter(Boolean).join(', ')}
                        </span>
                      </div>
                      {company.description && (
                        <p className="text-gray-600 mt-2">{company.description}</p>
                      )}
                      <div className="mt-4 flex items-center space-x-4">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusBadgeClass(company.companyStatus)}`}>
                          {company.companyStatus?.charAt(0).toUpperCase() + company.companyStatus?.slice(1)}
                        </span>
                        <span className="text-gray-500 text-sm">
                          Joined: {new Date(company.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => getCompanyDetails(company._id)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                      >
                        View Details
                      </button>
                      {company.companyStatus !== 'approved' &&  company.companyStatus !== 'rejected' &&(
                        <button
                          onClick={() => handleStatusUpdate(company._id, 'approve')}
                          disabled={updatingStatus === company._id}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                        >
                          {updatingStatus === company._id ? 'Updating...' : 'Approve'}
                        </button>
                      )}
                      {company.companyStatus !== 'rejected' && (
                        <button
                          onClick={() => handleReject(company)}
                          disabled={updatingStatus === company._id}
                          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                        >
                          {updatingStatus === company._id ? 'Updating...' : 'Reject'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            ))
          ) : (
            <Card className="text-center py-12">
              <div className="text-gray-500 mb-4">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No companies found</h3>
              <p className="text-gray-500">
                {filter === 'all'
                  ? 'No registered companies yet.'
                  : `No companies with ${filter} status.`}
              </p>
            </Card>
          )}
        </div>
      </div>
      <RejectModal
        isOpen={rejectModal.isOpen}
        onClose={() => setRejectModal({ isOpen: false, company: null })}
        onSubmit={handleRejectSubmit}
        loading={updatingStatus === rejectModal.company?._id}
        companyName={rejectModal.company?.companyName}
      />
      <CompanyDetailsModal
        isOpen={detailsModal.isOpen}
        onClose={() => setDetailsModal({ isOpen: false, company: null })}
        company={detailsModal.company}
      />
    </div>
  );
};

export default ManageCompanies;