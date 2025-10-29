import React, { useState, useEffect } from 'react';
import Card from '../../components/Card';
import { adminService } from '../../services/adminService';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
const ReportsAnalytics = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalCompanies: 0,
    totalInternships: 0,
    activeInternships: 0,
    completedInternships: 0,
    pendingApplications: 0,
    approvedApplications: 0,
    rejectedApplications: 0,
    totalApplications: 0,
     approvedCompanies: 0,  // Add this
     rejectedCompanies: 0 
  });

  // Monthly data for charts
  const [monthlyStats, setMonthlyStats] = useState({
    applications: [],
    internships: [],
    registrations: []
  });
  const [showRaw, setShowRaw] = useState(false);

  // Helper function to generate sample monthly data for a platform started in September
  const generateMonthlyData = (min, max) => {
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];
    return months.map((month, index) => ({
      month,
      value: (index >= 7 && index <= 9) ? Math.floor(Math.random() * (max - min + 1)) + min : 0
    }));
  };

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        // In real implementation, these would be separate API calls in adminService
        const data = await adminService.getStats();
      // Try to fetch monthly analytics data; fall back to empty arrays if not available
      let monthly = { applications: [], internships: [], registrations: [] };
      try {
        const m = await adminService.getMonthlyAnalytics();
        // Expecting format: { applications: [{month, value}], internships: [...], registrations: [...] }
        monthly = {
          applications: Array.isArray(m.applications) ? m.applications : [],
          internships: Array.isArray(m.internships) ? m.internships : [],
          registrations: Array.isArray(m.registrations) ? m.registrations : []
        };
      } catch (err) {
        void err;
        console.info('Monthly analytics not available from API, using sample data');
        monthly = {
          applications: generateMonthlyData(0, 5),
          internships: generateMonthlyData(0, 3),
          registrations: generateMonthlyData(1, 6)
        };
      }

      setStats(data);
      setMonthlyStats(monthly);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
    };

    fetchAnalytics();
  }, []);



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
          <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="text-gray-600 mt-2">
            Comprehensive overview of platform statistics and trends
          </p>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">  {stats.totalCompanies}</div>
              <div className="text-sm text-gray-600">Total Companies</div>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600"> {stats.pendingApprovals}</div>
              <div className="text-sm text-gray-600">Pending Approvals</div>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">{stats.approvedCompanies}</div>
              <div className="text-sm text-gray-600">Approved Companies</div>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <div className="text-3xl font-bold text-red-600">{stats.rejectedCompanies}</div>
              <div className="text-sm text-gray-600">Rejected Companies</div>
            </div>
          </Card>
        </div>

        {/* Detailed Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Company Status Overview */}
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Company Status Overview</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <span className="text-blue-800">Total Companies</span>
                <span className="font-semibold text-blue-800">
                    {stats.totalCompanies}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                <span className="text-yellow-800">Pending Approvals</span>
                <span className="font-semibold text-yellow-800"> {stats.pendingApprovals}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <span className="text-green-800">Approved Companies</span>
                <span className="font-semibold text-green-800">{stats.approvedCompanies}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                <span className="text-red-800">Rejected Companies</span>
                <span className="font-semibold text-red-800">{stats.rejectedCompanies}</span>
              </div>
            </div>
          </Card>

          {/* Internship Status */}
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Internship Status</h3>
            <div className="space-y-4">
            
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <span className="text-blue-800">Total Internships</span>
                <span className="font-semibold text-blue-800">{stats.totalInternships}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <span className="text-green-800">Total Students</span>
                <span className="font-semibold text-green-800">{stats.totalStudents}</span>
              </div>
               {/* <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <span className="text-purple-800">Total Companies</span>
                <span className="font-semibold text-purple-800">{stats.totalCompanies}</span>
              </div> */}
            </div>
          </Card>
        </div>

        {/* Monthly Trends */}
        <div className="grid grid-cols-1 gap-6 mb-8">
          <Card>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Trends</h3>
              <button
                className="text-sm text-blue-600 hover:underline"
                onClick={() => setShowRaw(!showRaw)}
              >
                {showRaw ? 'Hide' : 'Show'} raw data
              </button>
            </div>
            <div className="space-y-8">
              {/* Applications Trend */}
              <div>
                <h4 className="text-md font-medium text-gray-700 mb-3">Applications</h4>
                {monthlyStats.applications && monthlyStats.applications.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={monthlyStats.applications}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" fill="#3B82F6" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-sm text-gray-500">No monthly application data available</div>
                )}
              </div>

              {/* Internships Trend */}
              <div>
                <h4 className="text-md font-medium text-gray-700 mb-3">New Internships</h4>
                {monthlyStats.internships && monthlyStats.internships.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={monthlyStats.internships}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" fill="#8B5CF6" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-sm text-gray-500">No monthly internship data available</div>
                )}
              </div>

              {/* Registrations Trend */}
              <div>
                <h4 className="text-md font-medium text-gray-700 mb-3">New Registrations</h4>
                {monthlyStats.registrations && monthlyStats.registrations.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={monthlyStats.registrations}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" fill="#10B981" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-sm text-gray-500">No monthly registration data available</div>
                )}
              </div>
            </div>
          </Card>
          {showRaw && (
            <Card>
              <h4 className="text-md font-medium text-gray-700 mb-2">Raw stats</h4>
              <pre className="text-xs max-h-64 overflow-auto bg-gray-100 p-3 rounded">
                {JSON.stringify({ stats, monthlyStats }, null, 2)}
              </pre>
            </Card>
          )}
        </div>

       
      </div>
    </div>
  );
};

export default ReportsAnalytics;