import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import { GoogleLogin } from '@react-oauth/google';
import FormInput from '../../components/FormInput';

const CompanyRegister = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    companyName: '',
    email: '',
    password: '',
    confirmPassword: '',
    companyWebsite: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    phone: '',
    altPhone: '',
    description: '',
    establishedYear: '',
    industry: ''
  });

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

    // Company Name
    if (!formData.companyName.trim()) {
      newErrors.companyName = 'Company name is required';
    }

    // Email
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    // Phone
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^(\+91|91)?[6-9]\d{9}$/.test(formData.phone)) {
      newErrors.phone = 'Invalid phone number format';
    }

    // Address
    if (!formData.address.trim()) {
      newErrors.address = 'Address is required';
    }

    // City
    if (!formData.city.trim()) {
      newErrors.city = 'City is required';
    }

    // State
    if (!formData.state.trim()) {
      newErrors.state = 'State is required';
    }

    // Pincode
    if (!formData.pincode.trim()) {
      newErrors.pincode = 'Pincode is required';
    } else if (!/^\d{6}$/.test(formData.pincode)) {
      newErrors.pincode = 'Pincode must be 6 digits long';
    }
    // Company Website
  if (!formData.companyWebsite.trim()) {
    newErrors.companyWebsite = 'Company website is required';
  } else if (!/^https?:\/\/\S+\.\S+$/.test(formData.companyWebsite)) {
    newErrors.companyWebsite = 'Invalid website URL';
  }

  // Alternative Phone
  if (!formData.altPhone.trim()) {
    newErrors.altPhone = 'Alternative phone is required';
  } else if (!/^(\+91|91)?[6-9]\d{9}$/.test(formData.altPhone)) {
    newErrors.altPhone = 'Invalid alternative phone number format';
  }

  // Established Year
  if (!formData.establishedYear.trim()) {
    newErrors.establishedYear = 'Established year is required';
  } else if (!/^\d{4}$/.test(formData.establishedYear)) {
    newErrors.establishedYear = 'Established year must be 4 digits long';
  }

  // Description
  if (!formData.description.trim()) {
    newErrors.description = 'Description is required';
  } else if (formData.description.length < 10) {
    newErrors.description = 'Description must be at least 10 characters long';
  }

  // Industry
  if (!formData.industry.trim()) {
    newErrors.industry = 'Industry is required';
  }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    try {
      const registerData = {
        ...formData,
        role: 'company',
        companyStatus: 'pending'
      };
      delete registerData.confirmPassword;

      const response = await authService.register(registerData);
      login(response.user, response.token);
      
      // Redirect to company dashboard
      navigate('/company/dashboard');
    } catch (error) {
      setErrors({
        general: error.response?.data?.message || 'Registration failed. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    const id_token = credentialResponse?.credential;
    if (!id_token) {
      setErrors({ general: 'Google authentication failed' });
      return;
    }

    setLoading(true);
    try {
      const response = await authService.googleSignIn(id_token, 'company');
      login(response.user, response.token);
      navigate('/company/dashboard');
    } catch (error) {
      setErrors({ general: error.response?.data?.message || 'Google sign-in failed' });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleFailure = (err) => {
    console.error('Google login failed', err);
    setErrors({ general: 'Google login failed' });
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="text-center text-3xl font-extrabold text-gray-900">
          Register your Company
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          
          <Link to="/register" className="font-medium text-indigo-600 hover:text-indigo-500">
            If You're a Student! Click here
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {errors.general && (
              <div className="mb-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                {errors.general}
              </div>
            )}

            <FormInput
              label="Company Name"
              name="companyName"
              type="text"
              required
              value={formData.companyName}
              onChange={handleChange}
              error={errors.companyName}
            />

            <FormInput
              label="Email"
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={handleChange}
              error={errors.email}
            />

            <FormInput
              label="Phone"
              name="phone"
              type="tel"
              required
              value={formData.phone}
              onChange={handleChange}
              error={errors.phone}
            />

            <FormInput
              label="Address"
              name="address"
              type="text"
              required
              value={formData.address}
              onChange={handleChange}
              error={errors.address}
            />

            <FormInput
              label="City"
              name="city"
              type="text"
              required
              value={formData.city}
              onChange={handleChange}
              error={errors.city}
            />

            <FormInput
              label="State"
              name="state"
              type="text"
              required
              value={formData.state}
              onChange={handleChange}
              error={errors.state}
            />

            <FormInput
              label="Pincode"
              name="pincode"
              type="text"
              required
              value={formData.pincode}
              onChange={handleChange}
              error={errors.pincode}
            />

            <FormInput
              label="Password"
              name="password"
              type="password"
              required
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
            />

            <FormInput
              label="Confirm Password"
              name="confirmPassword"
              type="password"
              required
              value={formData.confirmPassword}
              onChange={handleChange}
              error={errors.confirmPassword}
            />

            <FormInput
              label="Company Website"
              name="companyWebsite"
              type="url"
              required
              value={formData.companyWebsite}
              onChange={handleChange}
              error={errors.companyWebsite}

            />

            <div className="grid grid-cols-2 gap-4">
              <FormInput
                label="Alternative Phone"
                name="altPhone"
                type="tel"
                required
                value={formData.altPhone}
                onChange={handleChange}
                error={errors.altPhone}
              />

              <FormInput
                label="Established Year"
                name="establishedYear"
                type="text"
                required
                value={formData.establishedYear}
                onChange={handleChange}
                error={errors.establishedYear}
              />
            </div>

            <FormInput
              label="Description"
              name="description"
              type="textarea"
              required
              value={formData.description}
              onChange={handleChange}
              error={errors.description}
            />

            <FormInput
              label="Industry"
              name="industry"
              type="text"
              required
              value={formData.industry}
              onChange={handleChange}
              error={errors.industry}
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Registering...' : 'Register'}
            </button>
            <div className="mt-4 flex justify-center">
              <GoogleLogin onSuccess={handleGoogleSuccess} onError={handleGoogleFailure} />
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CompanyRegister;