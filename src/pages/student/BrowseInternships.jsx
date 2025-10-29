import React, { useState, useEffect } from 'react';
import { internshipService } from '../../services/internshipService';
import { applicationService } from '../../services/applicationService';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/Card';
import FormInput from '../../components/FormInput';
import InternshipDetailsModal from '../../components/InternshipDetailsModal';
import ApplyModal from '../../components/ApplyModal';

const BrowseInternships = () => {
  const { user } = useAuth();
  console.log('user in BrowseInternships', user);
  const [allInternships, setAllInternships] = useState([]);
  const [internships, setInternships] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isFiltering, setIsFiltering] = useState(false);
  const [filters, setFilters] = useState({
    search: '',
    location: '',
    skills: ''
  });
  const [applying, setApplying] = useState(null);
  const [selectedInternshipId, setSelectedInternshipId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [selectedInternship, setSelectedInternship] = useState(null);
  
  useEffect(() => {
    const loadInitial = async () => {
      try {
        const data = await internshipService.getAll();
        setAllInternships(data);
        setInternships(data);
      } catch (error) {
        console.error('Error fetching internships:', error);
      } finally {
        setInitialLoading(false);
      }
    };
    loadInitial();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (initialLoading || allInternships.length === 0) return;
    setIsFiltering(true);
    const debounceId = setTimeout(() => {
      let filteredData = [...allInternships];

      // Apply search filter across title, company, description
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        filteredData = filteredData.filter((i) =>
          (i.title?.toLowerCase().includes(searchLower) ||
           i.company?.companyName?.toLowerCase().includes(searchLower) ||
           i.description?.toLowerCase().includes(searchLower))
        );
      }

      // Apply location filter
      if (filters.location) {
        const locationLower = filters.location.toLowerCase();
        filteredData = filteredData.filter((i) =>
          i.location?.toLowerCase().includes(locationLower)
        );
      }

      // Apply skills filter
      if (filters.skills) {
        const skillsLower = filters.skills.toLowerCase();
        filteredData = filteredData.filter((i) =>
          getSkillsList(i.skills).some((skill) =>
            skill.toLowerCase().includes(skillsLower)
          )
        );
      }

      setInternships(filteredData);
      setIsFiltering(false);
    }, 400);

    return () => clearTimeout(debounceId);
  }, [filters, initialLoading, allInternships]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleApply = (internship) => {
    setSelectedInternship(internship);
    setIsApplyModalOpen(true);
  };

  const handleSubmitApplication = async (coverLetter) => {
    if (!selectedInternship) return;
    
    setApplying(selectedInternship._id);
    try {
      await applicationService.apply(selectedInternship._id, {
        coverLetter,
        resumeUrl: user.resume ?? '',
      });

      // Update the internship to add current user to applicants array
      setInternships(prev =>
        prev.map(internship =>
          internship._id === selectedInternship._id
            ? {
              ...internship,
              applicants: [...(internship.applicants || []), { _id: user._id, name: user.name, email: user.email }]
            }
            : internship
        )
      );

      setIsApplyModalOpen(false);
      alert('Application submitted successfully!');
    } catch (error) {
      const msg = error?.response?.data?.message || 'Failed to submit application. Please try again.';
      alert(msg);
    } finally {
      setApplying(null);
      setSelectedInternship(null);
    }
  };

  const handleViewDetails = (internshipId) => {
    setSelectedInternshipId(internshipId);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedInternshipId(null);
  };

  const handleApplicationSuccess = (internshipId) => {
    // Update the internship to add current user to applicants array
    setInternships(prev =>
      prev.map(internship =>
        internship._id === internshipId
          ? {
            ...internship,
            applicants: [...(internship.applicants || []), { _id: user._id, name: user.name, email: user.email }]
          }
          : internship
      )
    );
  };

  const getSkillsList = (skills) => {
    if (typeof skills === 'string') return skills.split(',').map(s => s.trim());
    if (Array.isArray(skills)) {
      // Handle case where array contains comma-separated strings
      return skills.flatMap(skill =>
        typeof skill === 'string' ? skill.split(',').map(s => s.trim()) : skill
      );
    }
    return [];
  };

  const hasUserApplied = (internship) => {
    if (!user || !internship.applicants) return false;
    console.log('internship.applicants', internship.applicants, user)
    return internship.applicants.some(applicant => (applicant._id === user.id || applicant._id === user._id));
  };

  if (initialLoading) {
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
          <h1 className="text-3xl font-bold text-gray-900">Browse Internships</h1>
          <p className="text-gray-600 mt-2">
            Discover amazing internship opportunities that match your skills and interests
          </p>
        </div>

        {/* Filters */}
        <Card className="mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Search & Filters</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormInput
              label="Search Internships"
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Search by title, company, or description"
            />
            <FormInput
              label="Location"
              name="location"
              value={filters.location}
              onChange={handleFilterChange}
              placeholder="City, State, or Remote"
            />
            <FormInput
              label="Skills"
              name="skills"
              value={filters.skills}
              onChange={handleFilterChange}
              placeholder="e.g., React, Python, Marketing"
            />
          </div>
        </Card>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-gray-600">
            Found {internships.length} internship{internships.length !== 1 ? 's' : ''}
          </p>
          {isFiltering && (
            <p className="text-sm text-gray-400">Updating results…</p>
          )}
        </div>

        {/* Internships Grid */}
        {internships.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {internships.map((internship) => (
              <Card key={internship._id} className="hover:shadow-xl transition-shadow duration-200">
                <div className="mb-4">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {internship.title}
                  </h3>
                  <p className="text-blue-600 font-medium mb-2">
                    {internship.company?.companyName || 'Company Name'}
                  </p>
                  <p className="text-gray-600 text-sm mb-3">
                    {internship.location} • {internship.durationWeeks ? `${internship.durationWeeks} weeks` : internship.duration || 'Not specified'}
                  </p>
                </div>

                <div className="mb-4">
                  <p className="text-gray-700 text-sm line-clamp-3">
                    {internship.description}
                  </p>
                </div>

                <div className="mb-4">
                  <div className="flex flex-wrap gap-2">
                    {getSkillsList(internship.skills).map((skill, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between mb-4">
                  <div className="text-sm text-gray-600">
                    <span className="font-medium">Stipend:</span> ${internship.stipend}/month
                  </div>
                  <div className="text-sm text-gray-500">
                    Posted {new Date(internship.createdAt).toLocaleDateString()}
                  </div>
                </div>
{user && user.role === 'student' &&
                <div className="flex space-x-2">
                  {hasUserApplied(internship) ? (
                    <button
                      disabled
                      className="w-full bg-green-100 text-green-800 px-4 py-2 rounded-xl font-medium cursor-not-allowed"
                    >
                      Applied ✓
                    </button>
                  ) : (
                    <button
                      onClick={() => handleApply(internship)}
                      disabled={applying === internship._id}
                      className="w-full btn-primary disabled:opacity-50"
                    >
                      {applying === internship._id ? 'Applying...' : 'Apply Now'}
                    </button>
                  )}

                  <button
                    onClick={() => handleViewDetails(internship._id)}
                    className="w-full btn-secondary text-center"
                  >
                    View Details
                  </button>
                </div>
            }
              </Card>
            ))}
          </div>
        ) : (
          <Card className="text-center py-12">
            <div className="text-gray-500 mb-4">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No internships found</h3>
            <p className="text-gray-500 mb-4">
              Try adjusting your search criteria or check back later for new opportunities.
            </p>
            <button
              onClick={() => setFilters({ search: '', location: '', skills: '' })}
              className="btn-primary"
            >
              Clear Filters
            </button>
          </Card>
        )}

        {/* Internship Details Modal */}
        <InternshipDetailsModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          internshipId={selectedInternshipId}
          hasApplied={selectedInternshipId ? hasUserApplied(internships.find(i => i._id === selectedInternshipId)) : false}
          onApplicationSuccess={handleApplicationSuccess}
          currentUser={user}
        />

        {/* Apply Modal */}
        <ApplyModal
          isOpen={isApplyModalOpen}
          onClose={() => {
            setIsApplyModalOpen(false);
            setSelectedInternship(null);
          }}
          onSubmit={handleSubmitApplication}
          loading={applying === selectedInternship?._id}
          internship={selectedInternship}
        />
      </div>
    </div>
  );
};

export default BrowseInternships;
