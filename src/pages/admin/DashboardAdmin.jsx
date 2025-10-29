import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { adminService } from '../../services/adminService';
import Card from '../../components/Card';

const DashboardAdmin = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalCompanies: 0,
    totalInternships: 0,
    pendingCompanies: 0,
    pendingApplications: 0,
    approvedApplications: 0,
    rejectedApplications: 0,
    totalApplications: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const data = await adminService.getStats();
      setStats(data);
    } catch (error) {
      console.error('Error fetching admin stats:', error);
    } finally {
      setLoading(false);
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Admin Dashboard
          </h1>
          <p className="text-gray-600 mt-2">
            Welcome back, {user?.name}! Here's an overview of the system
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {stats.totalStudents}
              </div>
              <div className="text-sm text-gray-600">Total Students</div>
            </div>
          </Card>

          <Card>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {stats.totalCompanies}
              </div>
              <div className="text-sm text-gray-600">Total Companies</div>
            </div>
          </Card>

          <Card>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {stats.totalInternships}
              </div>
              <div className="text-sm text-gray-600">Total Internships</div>
            </div>
          </Card>

          <Card>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">
                {stats.pendingApprovals}
              </div>
              <div className="text-sm text-gray-600">Pending Approvals</div>
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <Link
                to="/admin/companies"
                className="block w-full btn-primary text-center"
              >
                Manage Companies
              </Link>
              {/* <Link
                to="/admin/stats"
                className="block w-full btn-secondary text-center"
              >
                Manage Companies
              </Link>
              <Link
                to="/admin/companies/pending"
                className="block w-full btn-secondary text-center"
              >
                Review Pending Approvals
              </Link> */}
            </div>
          </Card>

          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">System Status</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <span className="text-green-800 font-medium">System Status</span>
                <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                  Operational
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <span className="text-blue-800 font-medium">Database</span>
                <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                  Connected
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                <span className="text-yellow-800 font-medium">Pending Actions</span>
                <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
                  {stats.pendingCompanies} companies
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Recent System Activity</h3>
            {/* <Link to="/admin/activity" className="text-blue-600 hover:text-blue-700 font-medium">
              View All
            </Link> */}
          </div>

          <div className="space-y-4">
            <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm text-gray-900">
                  <span className="font-medium">System Check</span> - All services running normally
                </p>
                <p className="text-xs text-gray-500">2 minutes ago</p>
              </div>
            </div>

            <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm text-gray-900">
                  <span className="font-medium">Platform Insights</span> 
                </p>
                <p className="text-xs text-gray-500">Stay updated on student & company activity</p>
              </div>
            </div>

            <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
              <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm text-gray-900">
                  <span className="font-medium">Pending Approval</span>-{stats.pendingApprovals} Companies
                </p>
                {/* <p className="text-xs text-gray-500">1 hour ago</p> */}
              </div>
            </div>
          </div>
        </Card>

        {/* System Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Platform Information</h3>
            <div className="space-y-3 text-sm text-gray-600">
              <div className="flex justify-between">
                <span>Platform Version:</span>
                <span className="font-medium">1.0.0</span>
              </div>
              <div className="flex justify-between">
                <span>Last Updated:</span>
                <span className="font-medium">Today</span>
              </div>
              <div className="flex justify-between">
                <span>Total Users:</span>
                <span className="font-medium">{stats.totalInternships + stats.totalCompanies}</span>
              </div>
              <div className="flex justify-between">
                <span>Active Internships:</span>
                <span className="font-medium">{stats.totalInternships}</span>
              </div>
              {/* <div className="flex justify-between">
                <span>Total Applications:</span>
                <span className="font-medium">{stats.totalApplications}</span>
              </div> */}
            </div>
          </Card>

          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Links</h3>
            <div className="space-y-3">
              {/* <Link
                to="/admin/users"
                className="block text-blue-600 hover:text-blue-700 font-medium"
              >
                👥 User Management
              </Link>
              <Link
                to="/admin/internships"
                className="block text-blue-600 hover:text-blue-700 font-medium"
              >
                💼 Internship Management
              </Link> */}
              <Link
                to="/admin/reports"
                className="block text-blue-600 hover:text-blue-700 font-medium"
              >
                📊 Reports & Analytics
              </Link>
              {/* <Link
                to="/admin/settings"
                className="block text-blue-600 hover:text-blue-700 font-medium"
              >
                ⚙️ System Settings
              </Link> */}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DashboardAdmin;
