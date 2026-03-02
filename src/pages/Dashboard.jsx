import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { formatCurrency } from '../utils/exportUtils';
import StatCard from '../components/StatCard';
import SkeletonLoader from '../components/SkeletonLoader';
import GuidedTour from '../components/GuidedTour';
import {
  ShoppingCart,
  CreditCard,
  Users,
  CheckCircle,
  Clock,
  TrendingUp,
  Building2,
  Package,
  LayoutDashboard,
  FileText,
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/reports/dashboard');
      setStats(response.data.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const tourSteps = [
    {
      title: 'Welcome to NEEPCO Portal!',
      content: 'This is your main dashboard where you can see all procurement and payment statistics at a glance.',
      icon: <LayoutDashboard className="h-8 w-8 text-blue-600" />,
    },
    {
      title: 'Quick Stats',
      content: 'These cards show your key metrics including total procurements, payments, pending items, and completed orders.',
      icon: <TrendingUp className="h-8 w-8 text-green-600" />,
    },
    {
      title: 'Navigation Menu',
      content: 'Use the sidebar on the left to navigate between Procurements, Payments, Vendors, and Reports sections.',
      icon: <FileText className="h-8 w-8 text-purple-600" />,
    },
    {
      title: 'Dark Mode & Settings',
      content: 'Toggle dark mode and access your settings from the top-right corner. You can customize your preferences anytime!',
      icon: <Users className="h-8 w-8 text-indigo-600" />,
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="card">
          <div className="h-8 bg-gray-300 rounded w-1/3 animate-pulse"></div>
        </div>
        <SkeletonLoader type="card" count={4} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SkeletonLoader type="chart" count={2} />
        </div>
      </div>
    );
  }

  const procurementOverall = stats?.procurements?.overall[0] || {};
  const mseData = stats?.procurements?.mse[0] || {};
  const gemData = stats?.procurements?.gem[0] || {};
  const paymentOverall = stats?.payments?.overall[0] || {};
  const overdueData = stats?.payments?.overdue[0] || {};

  // Chart colors
  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  // Prepare category data for chart
  const categoryData = stats?.procurements?.byCategory?.map((item) => ({
    name: item._id || 'Other',
    value: item.amount,
    count: item.count,
  })) || [];

  // Prepare monthly trend data
  const monthlyData = stats?.procurements?.monthly?.map((item) => ({
    month: `${item._id.month}/${item._id.year}`,
    amount: item.amount,
    count: item.count,
  })).reverse() || [];

  // Status distribution data
  const statusData = [
    { name: 'Pending', value: procurementOverall.pending || 0 },
    { name: 'Approved', value: procurementOverall.approved || 0 },
    { name: 'Completed', value: procurementOverall.completed || 0 },
  ];

  return (
    <div className="space-y-6">
      <GuidedTour steps={tourSteps} />
      
      {/* Welcome Message */}
      <div className="card">
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-gray-600 mt-1">
          Here's what's happening with your procurement operations today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Procurements"
          value={procurementOverall.total || 0}
          icon={ShoppingCart}
          color="blue"
          subtitle={formatCurrency(procurementOverall.totalAmount || 0)}
        />
        <StatCard
          title="Total Payments"
          value={paymentOverall.total || 0}
          icon={CreditCard}
          color="green"
          subtitle={formatCurrency(paymentOverall.totalAmount || 0)}
        />
        <StatCard
          title="Pending Approvals"
          value={procurementOverall.pending || 0}
          icon={Clock}
          color="yellow"
        />
        <StatCard
          title="Completed"
          value={procurementOverall.completed || 0}
          icon={CheckCircle}
          color="green"
        />
      </div>

      {/* MSE & GeM Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              MSE Procurement
            </h3>
            <Building2 className="h-6 w-6 text-blue-600" />
          </div>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-600">Total Orders</p>
              <p className="text-2xl font-bold text-gray-900">
                {mseData.count || 0}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Amount</p>
              <p className="text-xl font-semibold text-blue-600">
                {formatCurrency(mseData.amount || 0)}
              </p>
            </div>
            <div className="pt-2 border-t">
              <p className="text-xs text-gray-500">
                {procurementOverall.total
                  ? ((mseData.count / procurementOverall.total) * 100).toFixed(1)
                  : 0}
                % of total procurements
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              GeM Portal Orders
            </h3>
            <Package className="h-6 w-6 text-green-600" />
          </div>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-600">Total Orders</p>
              <p className="text-2xl font-bold text-gray-900">
                {gemData.count || 0}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Amount</p>
              <p className="text-xl font-semibold text-green-600">
                {formatCurrency(gemData.amount || 0)}
              </p>
            </div>
            <div className="pt-2 border-t">
              <p className="text-xs text-gray-500">
                {procurementOverall.total
                  ? ((gemData.count / procurementOverall.total) * 100).toFixed(1)
                  : 0}
                % of total procurements
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Status */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card bg-yellow-50 border border-yellow-200">
          <h4 className="text-sm font-medium text-yellow-900 mb-2">
            Pending Payments
          </h4>
          <p className="text-2xl font-bold text-yellow-700">
            {paymentOverall.pending || 0}
          </p>
          <p className="text-sm text-yellow-600 mt-1">
            {formatCurrency(paymentOverall.pendingAmount || 0)}
          </p>
        </div>

        <div className="card bg-blue-50 border border-blue-200">
          <h4 className="text-sm font-medium text-blue-900 mb-2">
            Processing
          </h4>
          <p className="text-2xl font-bold text-blue-700">
            {paymentOverall.processing || 0}
          </p>
        </div>

        <div className="card bg-red-50 border border-red-200">
          <h4 className="text-sm font-medium text-red-900 mb-2">
            Overdue Payments
          </h4>
          <p className="text-2xl font-bold text-red-700">
            {overdueData.count || 0}
          </p>
          <p className="text-sm text-red-600 mt-1">
            {formatCurrency(overdueData.amount || 0)}
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trend */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Monthly Procurement Trend
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip
                formatter={(value, name) => [
                  name === 'amount' ? formatCurrency(value) : value,
                  name === 'amount' ? 'Amount' : 'Count',
                ]}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="amount"
                stroke="#3b82f6"
                strokeWidth={2}
                name="Amount"
              />
              <Line
                type="monotone"
                dataKey="count"
                stroke="#10b981"
                strokeWidth={2}
                name="Count"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Status Distribution */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Procurement Status Distribution
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) =>
                  `${name}: ${(percent * 100).toFixed(0)}%`
                }
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Category Distribution */}
        {categoryData.length > 0 && (
          <div className="card lg:col-span-2">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Top Categories by Amount
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip
                  formatter={(value, name) => [
                    name === 'value' ? formatCurrency(value) : value,
                    name === 'value' ? 'Amount' : 'Count',
                  ]}
                />
                <Legend />
                <Bar dataKey="value" fill="#3b82f6" name="Amount" />
                <Bar dataKey="count" fill="#10b981" name="Count" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Recent Activities */}
      {stats?.recentActivities && stats.recentActivities.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Recent Activities
          </h3>
          <div className="space-y-3">
            {stats.recentActivities.slice(0, 5).map((activity, index) => (
              <div
                key={index}
                className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex-shrink-0 w-2 h-2 mt-2 rounded-full bg-blue-600"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">
                    {activity.userName}
                  </p>
                  <p className="text-sm text-gray-600">{activity.action}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(activity.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;

