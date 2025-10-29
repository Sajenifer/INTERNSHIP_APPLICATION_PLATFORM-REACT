import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getNavLinks = () => {
    if (!isAuthenticated) {
      // Only show navigation links (no login/register) on the left when not authenticated;
      // keep Login/Register as action buttons on the right
      return [
        { to: '/', label: 'Home' },
        { to: '/internships', label: 'Browse Internships' }
      ];
    }

    if (user?.role === 'student') {
      return [
        { to: '/student/dashboard', label: 'Home' },
        { to: '/student/internships', label: 'Browse Internships' },
        { to: '/student/applications', label: 'My Applications' },
        { to: '/student/profile', label: 'Profile' }
      ];
    }

    if (user?.role === 'company') {
      return [
        { to: '/company/dashboard', label: 'Home' },
        { to: '/company/internships', label: 'My Internships' },
        { to: '/company/internships/new', label: 'Post Internship' }
      ];
    }

    if (user?.role === 'admin') {
      return [
        { to: '/admin/dashboard', label: 'Home' },
        { to: '/admin/companies', label: 'Manage Companies' }
      ];
    }

    return [];
  };

  return (
    <nav className="bg-white shadow-lg border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link to="/" className="text-2xl font-bold text-blue-600">
              InternConnect
            </Link>
          </div>

          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              {getNavLinks().map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-700">
                  Welcome, {user?.name || user?.email}
                </span>
                <button
                  onClick={handleLogout}
                  className="btn-secondary text-sm"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex space-x-2">
                <Link to="/login" className="btn-secondary text-sm">
                  Login
                </Link>
                <Link to="/register" className="btn-primary text-sm">
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
