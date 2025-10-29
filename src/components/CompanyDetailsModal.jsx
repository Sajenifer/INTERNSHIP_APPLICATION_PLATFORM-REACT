import React from 'react';

const CompanyDetailsModal = ({ isOpen, onClose, company }) => {
  if (!isOpen || !company) return null;
  const companyData = company.company?.length ? company.company[0]:{}
console.log(companyData.companyName);
  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="border-b border-gray-200 px-6 py-4 rounded-t-xl sticky top-0 bg-white">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">{companyData.companyName}</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
            >
              ×
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Basic Information */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-500">Email</p>
                <p className="text-gray-900">{companyData.email}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Role</p>
                <p className="text-gray-900 capitalize">{companyData.role}</p>
              </div>
              {companyData.phone && (
                <div>
                  <p className="text-sm font-medium text-gray-500">Primary Phone</p>
                  <p className="text-gray-900">{companyData.phone}</p>
                </div>
              )}
              {companyData.altPhone && (
                <div>
                  <p className="text-sm font-medium text-gray-500">Alternative Phone</p>
                  <p className="text-gray-900">{companyData.altPhone}</p>
                </div>
              )}
              {companyData.companyWebsite && (
                <div>
                  <p className="text-sm font-medium text-gray-500">Website</p>
                  <a
                    href={companyData.companyWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800"
                  >
                    {companyData.companyWebsite}
                  </a>
                </div>
              )}
              <div>
                <p className="text-sm font-medium text-gray-500">Status</p>
                <p className="capitalize">{companyData.companyStatus}</p>
              </div>
            </div>
          </div>

          {/* Company Information */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Company Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {companyData.establishedYear && (
                <div>
                  <p className="text-sm font-medium text-gray-500">Established Year</p>
                  <p className="text-gray-900">{companyData.establishedYear}</p>
                </div>
              )}
              {companyData.industry && (
                <div>
                  <p className="text-sm font-medium text-gray-500">Industry</p>
                  <p className="text-gray-900">{companyData.industry}</p>
                </div>
              )}
              <div>
                <p className="text-sm font-medium text-gray-500">Profile Status</p>
                <p className="text-gray-900">{companyData.profileCompleted ? 'Completed' : 'Incomplete'}</p>
              </div>
            </div>
          </div>

          {/* Location */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Location</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {companyData.address && (
                <div>
                  <p className="text-sm font-medium text-gray-500">Address</p>
                  <p className="text-gray-900">{companyData.address}</p>
                </div>
              )}
              {companyData.city && (
                <div>
                  <p className="text-sm font-medium text-gray-500">City</p>
                  <p className="text-gray-900">{companyData.city}</p>
                </div>
              )}
              {companyData.state && (
                <div>
                  <p className="text-sm font-medium text-gray-500">State</p>
                  <p className="text-gray-900">{companyData.state}</p>
                </div>
              )}
              {companyData.pincode && (
                <div>
                  <p className="text-sm font-medium text-gray-500">PIN Code</p>
                  <p className="text-gray-900">{companyData.pincode}</p>
                </div>
              )}
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Internships</p>
                  <p className="text-gray-900">{company.internshipCount ?? 0 }</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Applications</p>
                  <p className="text-gray-900">{company.applicantCount ?? 0 }</p>
                </div>
            </div>
          </div>

          {/* Description */}
          {companyData.description && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Description</h3>
              <p className="text-gray-700 whitespace-pre-line">{companyData.description}</p>
            </div>
          )}

          {/* Additional Information */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Additional Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-500">Registration Date</p>
                <p className="text-gray-900">
                  {new Date(companyData.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Last Updated</p>
                <p className="text-gray-900">
                  {new Date(companyData.updatedAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 px-6 py-4 bg-gray-50 rounded-b-xl">
          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyDetailsModal;