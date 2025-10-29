import React, { useState, useEffect, useCallback } from 'react';
import { internshipService } from '../services/internshipService';
import { applicationService } from '../services/applicationService';
import ApplyModal from './ApplyModal';

const InternshipDetailsModal = ({ isOpen, onClose, internshipId, hasApplied: initialHasApplied, onApplicationSuccess, currentUser }) => {
  const [internship, setInternship] = useState(null);
  const [loading, setLoading] = useState(false);
  const [applying, setApplying] = useState(false);
  const [skillMatchPercentage, setSkillMatchPercentage] = useState(0);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
console.log(currentUser);
  const getSkillsList = useCallback((skills) => {
    if (typeof skills === 'string') return skills.split(',').map(s => s.trim().toLowerCase());
    if (Array.isArray(skills)) {
      // Handle case where array contains comma-separated strings
      return skills.flatMap(skill => 
        typeof skill === 'string' ? skill.split(',').map(s => s.trim().toLowerCase()) : skill
      );
    }
    return [];
  }, []);

  const calculateSkillMatch = useCallback((internshipSkills, userSkills) => {
    if (!userSkills || !internshipSkills || internshipSkills.length === 0) return 0;

    const internshipSkillsList = getSkillsList(internshipSkills);
    const userSkillsList = getSkillsList(userSkills);
    
    const matchingSkills = internshipSkillsList.filter(skill =>
      userSkillsList.some(userSkill => userSkill.includes(skill) || skill.includes(userSkill))
    );

    return Math.round((matchingSkills.length / internshipSkillsList.length) * 100);
  }, [getSkillsList]); 
  useEffect(() => {
    const fetchInternshipDetails = async () => {
      setLoading(true);
      try {
        const data = await internshipService.getById(internshipId);
        setInternship(data);
        console.log(data);
        // Calculate skill match if user has skills
        if (currentUser?.skills && data.skills) {
          const matchPercentage = calculateSkillMatch(data.skills, currentUser.skills);
          setSkillMatchPercentage(matchPercentage);
        }
      } catch (error) {
        console.error('Error fetching internship details:', error);
        alert('Failed to load internship details');
      } finally {
        setLoading(false);
      }
    };

    if (isOpen && internshipId) {
      fetchInternshipDetails();
    }
  }, [isOpen, internshipId, currentUser?.skills, calculateSkillMatch]);

  const handleSubmitApplication = async (coverLetter) => {
    setApplying(true);
    try {
      await applicationService.apply(internshipId, {
        coverLetter,
        resumeUrl: currentUser.resume ?? '',
      });

      alert('Application submitted successfully!');
      onApplicationSuccess && onApplicationSuccess(internshipId);
      setIsApplyModalOpen(false);
      onClose();
    } catch (error) {
      const msg = error?.response?.data?.message || 'Failed to submit application. Please try again.';
      alert(msg);
    } finally {
      setApplying(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center p-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : internship ? (
            <>
              {/* Header */}
              <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-xl">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      {internship.title}
                    </h2>
                    <p className="text-blue-600 font-medium text-lg">
                      {internship.company?.companyName || 'Company Name'}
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

              {/* Content */}
              <div className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Main Content */}
                  <div className="lg:col-span-2 space-y-6">
                    {/* Description */}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">Description</h3>
                      <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                        {internship.description}
                      </p>
                    </div>

                    {/* Requirements */}
                    {internship.requirements && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-3">Requirements</h3>
                        <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                          {internship.requirements}
                        </p>
                      </div>
                    )}

                    {/* Responsibilities */}
                    {internship.responsibilities && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-3">Responsibilities</h3>
                        <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                          {internship.responsibilities}
                        </p>
                      </div>
                    )}

                    {/* Skills */}
                    {internship.skills && getSkillsList(internship.skills).length > 0 && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-3">Required Skills</h3>
                        <div className="flex flex-wrap gap-2">
                          {getSkillsList(internship.skills).map((skill, index) => (
                            <span
                              key={index}
                              className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full font-medium"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Sidebar */}
                  <div className="space-y-6">
                    {/* Skill Match */}
                    {currentUser?.skills && (
                      <div className="bg-blue-50 rounded-lg p-4 mb-4">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Skills Match</h3>
                        <div className="relative pt-1">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-semibold text-blue-700">
                              {skillMatchPercentage}% Match
                            </span>
                          </div>
                          <div className="overflow-hidden h-2 mt-2 text-xs flex rounded bg-blue-200">
                            <div
                              style={{ width: `${skillMatchPercentage}%` }}
                              className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-blue-600"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Key Details */}
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Details</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Location:</span>
                          <span className="font-medium">{internship.location}</span>
                        </div>
                         <div className="flex justify-between">
                           <span className="text-gray-600">Duration:</span>
                           <span className="font-medium">{internship.durationWeeks ? `${internship.durationWeeks} weeks` : internship.duration || 'Not specified'}</span>
                         </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Stipend:</span>
                          <span className="font-medium">${internship.stipend}/month</span>
                        </div>
                         <div className="flex justify-between">
                           <span className="text-gray-600">Mode:</span>
                           <span className="font-medium capitalize">{internship.mode || 'Not specified'}</span>
                         </div>
                         <div className="flex justify-between">
                           <span className="text-gray-600">Posted:</span>
                           <span className="font-medium">{formatDate(internship.createdAt)}</span>
                         </div>
                         <div className="flex justify-between">
                           <span className="text-gray-600">Status:</span>
                           <span className="font-medium capitalize">{internship.status || 'Active'}</span>
                         </div>
                        {internship.deadline && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Deadline:</span>
                            <span className="font-medium">{formatDate(internship.deadline)}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Company Info */}
                    {internship.company && (
                      <div className="bg-gray-50 rounded-lg p-4">
                        <h3 className="text-lg font-semibold text-gray-900 mb-3">Company</h3>
                        <div className="space-y-2">
                           <p className="font-medium text-gray-900">{internship.company.companyName}</p>
                          {internship.company.website && (
                            <a
                              href={internship.company.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:text-blue-800 text-sm"
                            >
                              Visit Website
                            </a>
                          )}
                          {internship.company.description && (
                            <p className="text-gray-600 text-sm mt-2">
                              {internship.company.description}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Apply Button */}
                    <div className="pt-4">
                      {initialHasApplied ? (
                        <button
                          disabled
                          className="w-full bg-green-100 text-green-800 px-6 py-3 rounded-xl font-medium cursor-not-allowed"
                        >
                          Applied ✓
                        </button>
                      ) : (
                        <button
                          onClick={() => setIsApplyModalOpen(true)}
                          disabled={applying}
                          className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl font-medium transition-colors duration-200"
                        >
                          {applying ? 'Applying...' : 'Apply Now'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="p-12 text-center">
              <p className="text-gray-500">Failed to load internship details</p>
              <button
                onClick={onClose}
                className="mt-4 px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg"
              >
                Close
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ApplyModal */}
      {isApplyModalOpen && (
        <ApplyModal
          isOpen={isApplyModalOpen}
          onClose={() => setIsApplyModalOpen(false)}
          onSubmit={handleSubmitApplication}
          loading={applying}
          internship={internship}
        />
      )}
    </>
  );
};

export default InternshipDetailsModal;
