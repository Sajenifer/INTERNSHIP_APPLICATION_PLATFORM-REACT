import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { profileService } from '../../services/profileService';
import FormInput from '../../components/FormInput';

const EditProfile = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [resumeFile, setResumeFile] = useState(null);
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

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const p = await profileService.getProfile();
        setFormData({
          dob: p?.dob ? p.dob.split('T')[0] : '',
          gender: p?.gender || '',
          phone: p?.phone || '',
          altPhone: p?.altPhone || '',
          address: p?.address || '',
          city: p?.city || '',
          state: p?.state || '',
          pincode: p?.pincode || '',
          collegeName: p?.collegeName || '',
          degree: p?.degree || '',
          branch: p?.branch || '',
          year: p?.year || '',
          grading: p?.grading || '',
          passingYear: p?.passingYear || '',
          technicalSkills: Array.isArray(p?.technicalSkills) ? p.technicalSkills.join(', ') : (p?.technicalSkills || ''),
          softSkills: Array.isArray(p?.softSkills) ? p.softSkills.join(', ') : (p?.softSkills || ''),
          certifications: Array.isArray(p?.certifications) ? p.certifications.join(', ') : (p?.certifications || ''),
          participations: Array.isArray(p?.participations) ? p.participations.join(', ') : (p?.participations || '')
        });
      } catch {
        setErrors({ general: 'Failed to load profile' });
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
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

  const validateForm = () => {
    const newErrors = {};

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^(\+91|91)?[6-9]\d{9}$/.test(formData.phone)) {
      newErrors.phone = 'Phone number must be valid (10 digits, starts with 6/7/8/9)';
    }

    if (!resumeFile) {
      newErrors.resume = 'Resume is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries({
        dob: formData.dob,
        gender: formData.gender,
        phone: formData.phone,
        altPhone: formData.altPhone,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        pincode: formData.pincode,
        collegeName: formData.collegeName,
        degree: formData.degree,
        branch: formData.branch,
        year: formData.year,
        grading: formData.grading,
        passingYear: formData.passingYear,
        technicalSkills: formData.technicalSkills,
        softSkills: formData.softSkills,
        certifications: formData.certifications,
        participations: formData.participations
      }).forEach(([k, v]) => {
        if (v !== undefined && v !== null) fd.append(k, v);
      });
      if (resumeFile) fd.append('resume', resumeFile);
      await profileService.updateProfile(fd);
      navigate('/student/profile');
    } catch (err) {
      setErrors({ general: err.response?.data?.message || 'Failed to save profile' });
    } finally {
      setSaving(false);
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
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Edit Profile</h1>
        <form onSubmit={handleSubmit} className="card space-y-6">
          {errors.general && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">
              {errors.general}
            </div>
          )}

          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormInput label="Date of Birth" type="date" name="dob" value={formData.dob} onChange={handleChange} />
              <div>
                <label className="form-label">Gender</label>
                <select name="gender" value={formData.gender} onChange={handleChange} className="form-input">
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <FormInput label="Phone Number" type="tel" name="phone" value={formData.phone} onChange={handleChange} placeholder="9876543210" required error={errors.phone} />
              <FormInput label="Alternate Phone" type="tel" name="altPhone" value={formData.altPhone} onChange={handleChange} placeholder="9123456789" error={errors.altPhone} />
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Address Information</h3>
            <div className="space-y-4">
              <FormInput label="Address" name="address" value={formData.address} onChange={handleChange} placeholder="123 Main Street" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormInput label="City" name="city" value={formData.city} onChange={handleChange} placeholder="Chennai" />
                <FormInput label="State" name="state" value={formData.state} onChange={handleChange} placeholder="Tamil Nadu" />
                <FormInput label="Pincode" name="pincode" value={formData.pincode} onChange={handleChange} placeholder="600001" error={errors.pincode} />
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Academic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormInput label="College Name" name="collegeName" value={formData.collegeName} onChange={handleChange} placeholder="IIT Madras" />
              <FormInput label="Degree" name="degree" value={formData.degree} onChange={handleChange} placeholder="B.Tech" />
              <FormInput label="Branch" name="branch" value={formData.branch} onChange={handleChange} placeholder="CSE" />
              <FormInput label="Year" name="year" value={formData.year} onChange={handleChange} placeholder="4" />
              <FormInput label="Grading (CGPA)" name="grading" type="number" step="0.1" min="0" max="10" value={formData.grading} onChange={handleChange} placeholder="8.5" error={errors.grading} />
              <FormInput label="Passing Year" name="passingYear" type="number" min="2020" max="2030" value={formData.passingYear} onChange={handleChange} placeholder="2025" error={errors.passingYear} />
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Skills & Experience</h3>
            <div className="space-y-4">
              <FormInput label="Technical Skills" name="technicalSkills" value={formData.technicalSkills} onChange={handleChange} placeholder="JavaScript, Node.js, React" />
              <FormInput label="Soft Skills" name="softSkills" value={formData.softSkills} onChange={handleChange} placeholder="Teamwork, Leadership" />
              <FormInput label="Certifications" name="certifications" value={formData.certifications} onChange={handleChange} placeholder="AWS Certified, Google Cloud" />
              <FormInput label="Participations/Achievements" name="participations" value={formData.participations} onChange={handleChange} placeholder="Hackathon 2024" />
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Resume (optional)</h3>
            <input type="file" accept=".pdf,.doc,.docx" onChange={handleFileChange} className="form-input" />
            {errors.resume && <p className="text-red-500 text-sm mt-1">{errors.resume}</p>}
          </div>

          <div className="flex justify-end space-x-3">
            <button type="button" className="btn-secondary" onClick={() => navigate('/student/profile')} disabled={saving}>Cancel</button>
            <button type="submit" className="btn-primary disabled:opacity-50" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfile;


