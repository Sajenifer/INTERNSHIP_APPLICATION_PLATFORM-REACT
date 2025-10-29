import React, { useState} from 'react';
import { profileService } from '../services/profileService';
import FormInput from './FormInput';

const ProfileCompletionModal = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    dob: '',
    gender: '',
    phone: '',
    altPhone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    collegeName: '',
    degree: '',
    branch: '',
    year: '',
    grading: '',
    passingYear: '',
    technicalSkills: '',
    softSkills: '',
    certifications: '',
    participations: ''
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [resumeFile, setResumeFile] = useState(null);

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
    
    if (!formData.dob) newErrors.dob = 'Date of birth is required';
    if (!formData.gender) newErrors.gender = 'Gender is required';
    if (!formData.phone) newErrors.phone = 'Phone number is required';
    if (formData.phone && !/^\d{10}$/.test(formData.phone)) {
      newErrors.phone = 'Phone number must be 10 digits';
    }
    if (formData.altPhone && !/^\d{10}$/.test(formData.altPhone)) {
      newErrors.altPhone = 'Alternate phone must be 10 digits';
    }
    if (!formData.address) newErrors.address = 'Address is required';
    if (!formData.city) newErrors.city = 'City is required';
    if (!formData.state) newErrors.state = 'State is required';
    if (!formData.pincode) newErrors.pincode = 'Pincode is required';
    if (formData.pincode && !/^\d{6}$/.test(formData.pincode)) {
      newErrors.pincode = 'Pincode must be 6 digits';
    }
    if (!formData.collegeName) newErrors.collegeName = 'College name is required';
    if (!formData.degree) newErrors.degree = 'Degree is required';
    if (!formData.branch) newErrors.branch = 'Branch is required';
    if (!formData.year) newErrors.year = 'Year is required';
    if (!formData.grading) newErrors.grading = 'Grading is required';
    if (formData.grading && (isNaN(formData.grading) || formData.grading < 0 || formData.grading > 10)) {
      newErrors.grading = 'Grading must be between 0 and 10';
    }
    if (!formData.passingYear) newErrors.passingYear = 'Passing year is required';
    if (formData.passingYear && (isNaN(formData.passingYear) || formData.passingYear < 2020 || formData.passingYear > 2030)) {
      newErrors.passingYear = 'Passing year must be between 2020 and 2030';
    }
    if (!resumeFile) newErrors.resume = 'Resume is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    try {
      // Create FormData with all profile information and resume
      const formDataToSend = new FormData();
      
      // Add all profile fields
      formDataToSend.append('dob', formData.dob);
      formDataToSend.append('gender', formData.gender);
      formDataToSend.append('phone', formData.phone);
      if (formData.altPhone) formDataToSend.append('altPhone', formData.altPhone);
      formDataToSend.append('address', formData.address);
      formDataToSend.append('city', formData.city);
      formDataToSend.append('state', formData.state);
      formDataToSend.append('pincode', formData.pincode);
      formDataToSend.append('collegeName', formData.collegeName);
      formDataToSend.append('degree', formData.degree);
      formDataToSend.append('branch', formData.branch);
      formDataToSend.append('year', formData.year);
      formDataToSend.append('grading', formData.grading);
      formDataToSend.append('passingYear', formData.passingYear);
      
      // Add skills as comma-separated strings
      formDataToSend.append('technicalSkills', formData.technicalSkills);
      formDataToSend.append('softSkills', formData.softSkills);
      if (formData.certifications) formDataToSend.append('certifications', formData.certifications);
      if (formData.participations) formDataToSend.append('participations', formData.participations);
      
      // Add resume file
      formDataToSend.append('resume', resumeFile);

      // Send everything in one API call
      await profileService.updateProfile(formDataToSend);
      
      onSuccess();
    } catch (error) {
      setErrors({
        general: error.response?.data?.message || 'Failed to update profile. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setErrors(prev => ({ ...prev, resume: 'File size must be less than 5MB' }));
        return;
      }
      if (!file.type.includes('pdf') && !file.type.includes('doc') && !file.type.includes('docx')) {
        setErrors(prev => ({ ...prev, resume: 'Only PDF, DOC, and DOCX files are allowed' }));
        return;
      }
      setResumeFile(file);
      setErrors(prev => ({ ...prev, resume: '' }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white/95 backdrop-blur-md rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-white/20">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">Complete Your Profile</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>
          <p className="text-gray-600 mt-2">
            Please complete your profile to access all features
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {errors.general && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">
              {errors.general}
            </div>
          )}

          {/* Personal Information */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormInput
                label="Date of Birth"
                type="date"
                name="dob"
                value={formData.dob}
                onChange={handleChange}
                required
                error={errors.dob}
              />

              <div>
                <label className="form-label">Gender <span className="text-red-500">*</span></label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="form-input"
                  required
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
                {errors.gender && (
                  <p className="text-red-500 text-sm mt-1">{errors.gender}</p>
                )}
              </div>

              <FormInput
                label="Phone Number"
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="9876543210"
                required
                error={errors.phone}
              />

              <FormInput
                label="Alternate Phone"
                type="tel"
                name="altPhone"
                value={formData.altPhone}
                onChange={handleChange}
                placeholder="9123456789"
                error={errors.altPhone}
              />
            </div>
          </div>

          {/* Address Information */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Address Information</h3>
            <div className="space-y-4">
              <FormInput
                label="Address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="123 Main Street"
                required
                error={errors.address}
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormInput
                  label="City"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="Chennai"
                  required
                  error={errors.city}
                />

                <FormInput
                  label="State"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  placeholder="Tamil Nadu"
                  required
                  error={errors.state}
                />

                <FormInput
                  label="Pincode"
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleChange}
                  placeholder="600001"
                  required
                  error={errors.pincode}
                />
              </div>
            </div>
          </div>

          {/* Academic Information */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Academic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormInput
                label="College Name"
                name="collegeName"
                value={formData.collegeName}
                onChange={handleChange}
                placeholder="IIT Madras"
                required
                error={errors.collegeName}
              />

              <FormInput
                label="Degree"
                name="degree"
                value={formData.degree}
                onChange={handleChange}
                placeholder="B.Tech"
                required
                error={errors.degree}
              />

              <FormInput
                label="Branch"
                name="branch"
                value={formData.branch}
                onChange={handleChange}
                placeholder="CSE"
                required
                error={errors.branch}
              />

              <FormInput
                label="Year"
                name="year"
                value={formData.year}
                onChange={handleChange}
                placeholder="4"
                required
                error={errors.year}
              />

              <FormInput
                label="Grading (CGPA)"
                name="grading"
                type="number"
                step="0.1"
                min="0"
                max="10"
                value={formData.grading}
                onChange={handleChange}
                placeholder="8.5"
                required
                error={errors.grading}
              />

              <FormInput
                label="Passing Year"
                name="passingYear"
                type="number"
                min="2020"
                max="2030"
                value={formData.passingYear}
                onChange={handleChange}
                placeholder="2025"
                required
                error={errors.passingYear}
              />
            </div>
          </div>

          {/* Skills and Experience */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Skills & Experience</h3>
            <div className="space-y-4">
              <FormInput
                label="Technical Skills"
                name="technicalSkills"
                value={formData.technicalSkills}
                onChange={handleChange}
                placeholder="JavaScript, Node.js, React (comma-separated)"
                required
                error={errors.technicalSkills}
              />

              <FormInput
                label="Soft Skills"
                name="softSkills"
                value={formData.softSkills}
                onChange={handleChange}
                placeholder="Teamwork, Leadership, Communication (comma-separated)"
                required
                error={errors.softSkills}
              />

              <FormInput
                label="Certifications"
                name="certifications"
                value={formData.certifications}
                onChange={handleChange}
                placeholder="AWS Certified, Google Cloud (comma-separated)"
                error={errors.certifications}
              />

              <FormInput
                label="Participations/Achievements"
                name="participations"
                value={formData.participations}
                onChange={handleChange}
                placeholder="Hackathon 2024, Coding Competition (comma-separated)"
                error={errors.participations}
              />
            </div>
          </div>

          {/* Resume Upload */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Resume Upload</h3>
            <div>
              <label className="form-label">
                Resume <span className="text-red-500">*</span>
              </label>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
                className="form-input"
                required
              />
              <p className="text-sm text-gray-500 mt-1">
                Accepted formats: PDF, DOC, DOCX (Max size: 5MB)
              </p>
              {errors.resume && (
                <p className="text-red-500 text-sm mt-1">{errors.resume}</p>
              )}
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary disabled:opacity-50"
            >
              {loading ? 'Updating Profile...' : 'Complete Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfileCompletionModal;
