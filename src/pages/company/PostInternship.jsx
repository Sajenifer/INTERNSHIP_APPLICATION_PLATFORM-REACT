import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { internshipService } from '../../services/internshipService';
import FormInput from '../../components/FormInput';
import Card from '../../components/Card';

const PostInternship = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    duration: '',
    stipend: '',
    skills: '',
    requirements: '',
    benefits: '',
    status: 'draft'
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }
    
    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    } else if (formData.description.length < 50) {
      newErrors.description = 'Description must be at least 50 characters';
    }
    
    if (!formData.location.trim()) {
      newErrors.location = 'Location is required';
    }
    
    if (!formData.duration.trim()) {
      newErrors.duration = 'Duration is required';
    }
    
    if (!formData.stipend.trim()) {
      newErrors.stipend = 'Stipend is required';
    } else if (isNaN(formData.stipend) || Number(formData.stipend) < 0) {
      newErrors.stipend = 'Stipend must be a valid number';
    }
    
    if (!formData.skills.trim()) {
      newErrors.skills = 'Skills are required';
    }
console.log('newErrors',newErrors);
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    console.log('handleSubmit');
    e.preventDefault();
    
    if (!validateForm()) {
    console.log('validateForm');

      return
    };

    setLoading(true);
    try {
      await internshipService.create(formData);
      alert('Internship posted successfully!');
      navigate('/company/dashboard');
    } catch (error) {
      setErrors({
        general: error.response?.data?.message || 'Failed to post internship. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDraft = async () => {
    setFormData(prev => ({ ...prev, status: 'draft' }));
    await handleSubmit(new Event('submit'));
  };

  const handlePublish = async () => {
    console.log('handlePublish');
    setFormData(prev => ({ ...prev, status: 'active' }));
    await handleSubmit(new Event('submit'));
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Post New Internship</h1>
          <p className="text-gray-600 mt-2">
            Create an engaging internship opportunity to attract talented students
          </p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-6">
            {errors.general && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">
                {errors.general}
              </div>
            )}

            {/* Basic Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput
                  label="Internship Title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g., Frontend Developer Intern"
                  required
                  error={errors.title}
                />

                <FormInput
                  label="Location"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="e.g., New York, NY or Remote"
                  required
                  error={errors.location}
                />

                <FormInput
                  label="Duration"
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  placeholder="e.g., 3 months, 6 months"
                  required
                  error={errors.duration}
                />

                <FormInput
                  label="Monthly Stipend ($)"
                  name="stipend"
                  type="number"
                  value={formData.stipend}
                  onChange={handleChange}
                  placeholder="e.g., 2500"
                  required
                  error={errors.stipend}
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Description & Requirements</h3>
              <div className="space-y-4">
                <div>
                  <label className="form-label">
                    Internship Description <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={4}
                    className={`form-input ${errors.description ? 'border-red-500 focus:ring-red-500' : ''}`}
                    placeholder="Describe the internship role, responsibilities, and what students will learn..."
                    required
                  />
                  {errors.description && (
                    <p className="text-red-500 text-sm mt-1">{errors.description}</p>
                  )}
                </div>

                <div>
                  <label className="form-label">
                    Required Skills <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="skills"
                    value={formData.skills}
                    onChange={handleChange}
                    className={`form-input ${errors.skills ? 'border-red-500 focus:ring-red-500' : ''}`}
                    placeholder="e.g., React, JavaScript, HTML, CSS (comma-separated)"
                    required
                  />
                  {errors.skills && (
                    <p className="text-red-500 text-sm mt-1">{errors.skills}</p>
                  )}
                </div>

                <div>
                  <label className="form-label">Additional Requirements</label>
                  <textarea
                    name="requirements"
                    value={formData.requirements}
                    onChange={handleChange}
                    rows={3}
                    className="form-input"
                    placeholder="Any additional requirements, qualifications, or preferences..."
                  />
                </div>

                <div>
                  <label className="form-label">Benefits & Perks</label>
                  <textarea
                    name="benefits"
                    value={formData.benefits}
                    onChange={handleChange}
                    rows={3}
                    className="form-input"
                    placeholder="What students will gain: mentorship, networking, potential full-time offer, etc."
                  />
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={loading}
                className="flex-1 btn-secondary disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Save as Draft'}
              </button>
              
              <button
                type="button"
                onClick={handlePublish}
                disabled={loading}
                className="flex-1 btn-primary disabled:opacity-50"
              >
                {loading ? 'Publishing...' : 'Publish Internship'}
              </button>
            </div>
          </form>
        </Card>

        {/* Tips */}
        <Card className="mt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">💡 Tips for a Great Internship Post</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Be Specific</h4>
              <ul className="space-y-1">
                <li>• Clearly define the role and responsibilities</li>
                <li>• Specify required and preferred skills</li>
                <li>• Include realistic duration and stipend</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Highlight Benefits</h4>
              <ul className="space-y-1">
                <li>• Mention learning opportunities</li>
                <li>• Include mentorship and networking</li>
                <li>• Potential for full-time employment</li>
              </ul>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default PostInternship;
