import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { GoogleOAuthProvider } from '@react-oauth/google';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Public Pages
import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import CompanyRegister from './pages/auth/CompanyRegister';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

// Student Pages
import DashboardStudent from './pages/student/DashboardStudent';
import BrowseInternships from './pages/student/BrowseInternships';
import MyApplications from './pages/student/MyApplications';
import Profile from './pages/student/Profile';
import EditProfile from './pages/student/EditProfile';

// Company Pages
import DashboardCompany from './pages/company/DashboardCompany';
import PostInternship from './pages/company/PostInternship';
import ManageInternships from './pages/company/ManageInternships';
import AcceptedStudents from './pages/company/AcceptedStudents';

// Admin Pages
import DashboardAdmin from './pages/admin/DashboardAdmin';
import ManageCompanies from './pages/admin/ManageCompanies';
import ReportsAnalytics from './pages/admin/ReportsAnalytics';

function App() {
  return (
  <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || '384587256747-bjt7q5vpp2fivtru8f8607m6o8qcfng5.apps.googleusercontent.com'}>
      <AuthProvider>
        <Router>
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password/:token" element={<ResetPassword />} />
              <Route path="/register" element={<Register />} />
              <Route path="/register/company" element={<CompanyRegister />} />
              <Route path="/register/company" element={<CompanyRegister />} />
              <Route path="/internships" element={<BrowseInternships />} />

              {/* Student Routes */}
              <Route 
                path="/student/dashboard" 
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <DashboardStudent />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/student/internships" 
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <BrowseInternships />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/student/profile" 
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <Profile />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/student/profile/edit" 
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <EditProfile />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/student/applications" 
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <MyApplications />
                  </ProtectedRoute>
                } 
              />

              {/* Company Routes */}
              <Route 
                path="/company/dashboard" 
                element={
                  <ProtectedRoute allowedRoles={['company']}>
                    <DashboardCompany />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/company/internships/new" 
                element={
                  <ProtectedRoute allowedRoles={['company']}>
                    <PostInternship />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/company/internships" 
                element={
                  <ProtectedRoute allowedRoles={['company']}>
                    <ManageInternships />
                  </ProtectedRoute>
                } 
              />
              <Route
                path="/company/accepted-students"
                element={
                  <ProtectedRoute allowedRoles={['company']}>
                    <AcceptedStudents />
                  </ProtectedRoute>
                }
              />

              {/* Admin Routes */}
              <Route 
                path="/admin/dashboard" 
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <DashboardAdmin />
                  </ProtectedRoute>
                }
              />
              <Route 
                path="/admin/companies" 
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <ManageCompanies />
                  </ProtectedRoute>
                }
              />
              <Route 
                path="/admin/reports" 
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <ReportsAnalytics />
                  </ProtectedRoute>
                }
              />
              {/* Catch all route */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
        </Router>
      </AuthProvider>
    </GoogleOAuthProvider>
  );
}

export default App;
