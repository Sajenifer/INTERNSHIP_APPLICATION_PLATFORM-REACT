import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { profileService } from '../../services/profileService';
import Card from '../../components/Card';
import { Link } from 'react-router-dom';

const Profile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await profileService.getProfile();
        setProfile(data);
      } catch {
        setError('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  const sectionClass = 'grid grid-cols-1 md:grid-cols-2 gap-4';
  const item = (label, value) => (
    <div>
      <div className="text-sm text-gray-500">{label}</div>
      <div className="text-gray-900 font-medium break-words">{value || '—'}</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
          <p className="text-gray-600 mt-2">View your account and profile details</p>
          <div className="mt-4">
            <Link to="/student/profile/edit" className="btn-primary text-sm">Edit Profile</Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6">
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Account Information</h3>
            <div className={sectionClass}>
              {item('Name', user?.name)}
              {item('Email', user?.email)}
              {item('Role', user?.role)}
            </div>
          </Card>

          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h3>
            <div className={sectionClass}>
              {item('Date of Birth', profile?.dob ? new Date(profile.dob).toLocaleDateString() : '')}
              {item('Gender', profile?.gender)}
              {item('Phone', profile?.phone)}
              {item('Alternate Phone', profile?.altPhone)}
              {item('Address', profile?.address)}
              {item('City', profile?.city)}
              {item('State', profile?.state)}
              {item('Pincode', profile?.pincode)}
            </div>
          </Card>

          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Academic Information</h3>
            <div className={sectionClass}>
              {item('College Name', profile?.collegeName)}
              {item('Degree', profile?.degree)}
              {item('Branch', profile?.branch)}
              {item('Year', profile?.year)}
              {item('Grading (CGPA)', profile?.grading)}
              {item('Passing Year', profile?.passingYear)}
            </div>
          </Card>

          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Skills & Extras</h3>
            <div className={sectionClass}>
              {item('Technical Skills', Array.isArray(profile?.technicalSkills) ? profile.technicalSkills.join(', ') : profile?.technicalSkills)}
              {item('Soft Skills', Array.isArray(profile?.softSkills) ? profile.softSkills.join(', ') : profile?.softSkills)}
              {item('Certifications', Array.isArray(profile?.certifications) ? profile.certifications.join(', ') : profile?.certifications)}
              {item('Participations', Array.isArray(profile?.participations) ? profile.participations.join(', ') : profile?.participations)}
            </div>
          </Card>

          {profile?.resumeUrl && (
            <Card>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Resume</h3>
              <a
                href={`${import.meta.env.VITE_SERVICE_API}${profile.resumeUrl}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center text-blue-600 hover:text-blue-700 font-medium"
              >
                View Uploaded Resume
              </a>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;


