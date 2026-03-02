import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { formatCurrency, exportToPDF } from '../utils/exportUtils';
import StatCard from '../components/StatCard';
import toast from 'react-hot-toast';
import { Building2, Package, TrendingUp, Award } from 'lucide-react';
import {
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

const MSEGeM = () => {
  const [mseData, setMseData] = useState(null);
  const [gemData, setGemData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [mseResponse, gemResponse] = await Promise.all([
        api.get('/reports/mse'),
        api.get('/reports/gem'),
      ]);

      // Safely extract data with proper validation
      const mseDataResponse = mseResponse?.data?.data || mseResponse?.data;
      const gemDataResponse = gemResponse?.data?.data || gemResponse?.data;

      setMseData(mseDataResponse || {
        summary: [{}],
        byVendor: [],
        byMonth: [],
        percentages: { count: 0, amount: 0 }
      });
      setGemData(gemDataResponse || {
        summary: [{}],
        byCategory: [],
        byMonth: [],
        percentages: { count: 0, amount: 0 }
      });
    } catch (err) {
      console.error('Error fetching MSE/GeM data:', err);
      const errorMessage = err.response?.data?.message || 'Failed to fetch MSE/GeM data';
      setError(errorMessage);
      toast.error(errorMessage);
      // Set empty data structure to prevent crashes
      setMseData({
        summary: [{}],
        byVendor: [],
        byMonth: [],
        percentages: { count: 0, amount: 0 }
      });
      setGemData({
        summary: [{}],
        byCategory: [],
        byMonth: [],
        percentages: { count: 0, amount: 0 }
      });
    } finally {
      setLoading(false);
    }
  };

  const handleExportMSEReport = () => {
    if (!mseData?.byVendor || mseData.byVendor.length === 0) {
      toast.error('No MSE data available to export');
      return;
    }
    
    const exportData = mseData.byVendor.map((v) => ({
      'Vendor': v._id,
      'Orders': v.count,
      'Amount': formatCurrency(v.amount),
    }));

    exportToPDF(exportData, 'mse-report', 'NEEPCO MSE Procurement Report');
    toast.success('MSE report exported successfully');
  };

  const handleExportGeMReport = () => {
    if (!gemData?.byCategory || gemData.byCategory.length === 0) {
      toast.error('No GeM data available to export');
      return;
    }
    
    const exportData = gemData.byCategory.map((c) => ({
      'Category': c._id,
      'Orders': c.count,
      'Amount': formatCurrency(c.amount),
    }));

    exportToPDF(exportData, 'gem-report', 'NEEPCO GeM Procurement Report');
    toast.success('GeM report exported successfully');
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">MSE & GeM Tracking</h2>
          <p className="text-gray-600 mt-1">
            Monitor procurement from MSE sector and GeM portal
          </p>
        </div>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  // Safely access summary data
  const mseSummary = mseData?.summary?.[0] || {};
  const gemSummary = gemData?.summary?.[0] || {};
  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  // Prepare MSE vendor data for chart
  const mseVendorData = mseData?.byVendor?.slice(0, 5).map((v) => ({
    name: v?._id ? String(v._id).substring(0, 20) : 'Unknown',
    amount: v?.amount || 0,
    count: v?.count || 0,
  })).filter(v => v.name !== 'Unknown') || [];

  // Prepare GeM category data for chart
  const gemCategoryData = gemData?.byCategory?.map((c) => ({
    name: c?._id || 'Unknown',
    value: c?.amount || 0,
    count: c?.count || 0,
  })).filter(c => c.name !== 'Unknown') || [];

  // Prepare MSE monthly data
  const mseMonthlyData = mseData?.byMonth?.map((m) => ({
    month: m?._id?.month && m?._id?.year 
      ? `${m._id.month}/${m._id.year}` 
      : 'N/A',
    amount: m?.amount || 0,
    count: m?.count || 0,
  })).filter(m => m.month !== 'N/A').reverse() || [];

  // Prepare GeM monthly data
  const gemMonthlyData = gemData?.byMonth?.map((m) => ({
    month: m?._id?.month && m?._id?.year 
      ? `${m._id.month}/${m._id.year}` 
      : 'N/A',
    amount: m?.amount || 0,
    count: m?.count || 0,
  })).filter(m => m.month !== 'N/A').reverse() || [];

  // If no data after loading, show message
  if (!mseData && !gemData) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">MSE & GeM Tracking</h2>
          <p className="text-gray-600 mt-1">
            Monitor procurement from MSE sector and GeM portal
          </p>
        </div>
        <div className="card text-center py-12">
          <p className="text-gray-500">Unable to load MSE/GeM data. Please try again later.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">MSE & GeM Tracking</h2>
        <p className="text-gray-600 mt-1">
          Monitor procurement from MSE sector and GeM portal
        </p>
      </div>

      {/* MSE Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <Building2 className="h-6 w-6 text-purple-600" />
            MSE (Micro & Small Enterprises) Procurement
          </h3>
          <button onClick={handleExportMSEReport} className="btn btn-primary">
            Export MSE Report
          </button>
        </div>

        {/* MSE Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <StatCard
            title="Total MSE Orders"
            value={mseSummary.totalCount || 0}
            icon={Building2}
            color="purple"
          />
          <StatCard
            title="Total MSE Amount"
            value={formatCurrency(mseSummary.totalAmount || 0)}
            icon={TrendingUp}
            color="purple"
          />
          <StatCard
            title="MSE Percentage (Orders)"
            value={`${mseData?.percentages?.count || 0}%`}
            icon={Award}
            color="indigo"
          />
          <StatCard
            title="MSE Percentage (Amount)"
            value={`${mseData?.percentages?.amount || 0}%`}
            icon={Award}
            color="indigo"
          />
        </div>

        {/* MSE Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top MSE Vendors */}
          <div className="card">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">
              Top MSE Vendors by Amount
            </h4>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={mseVendorData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip
                  formatter={(value, name) => [
                    name === 'amount' ? formatCurrency(value) : value,
                    name === 'amount' ? 'Amount' : 'Count',
                  ]}
                />
                <Legend />
                <Bar dataKey="amount" fill="#8b5cf6" name="Amount" />
                <Bar dataKey="count" fill="#a78bfa" name="Count" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* MSE Monthly Trend */}
          <div className="card">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">
              MSE Monthly Trend
            </h4>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={mseMonthlyData}>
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
                <Bar dataKey="amount" fill="#8b5cf6" name="Amount" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* MSE Vendors Table */}
        <div className="card">
          <h4 className="text-lg font-semibold text-gray-900 mb-4">
            All MSE Vendors
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Vendor Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Order Count
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Amount
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {mseData?.byVendor?.map((vendor, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {vendor?._id || 'Unknown'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {vendor?.count || 0}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                      {formatCurrency(vendor?.amount || 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {(!mseData?.byVendor || mseData.byVendor.length === 0) && (
              <div className="text-center py-12">
                <p className="text-gray-500">No MSE procurement data available</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="border-t border-gray-200 my-8"></div>

      {/* GeM Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <Package className="h-6 w-6 text-green-600" />
            GeM (Government e-Marketplace) Procurement
          </h3>
          <button onClick={handleExportGeMReport} className="btn btn-success">
            Export GeM Report
          </button>
        </div>

        {/* GeM Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <StatCard
            title="Total GeM Orders"
            value={gemSummary.totalCount || 0}
            icon={Package}
            color="green"
          />
          <StatCard
            title="Total GeM Amount"
            value={formatCurrency(gemSummary.totalAmount || 0)}
            icon={TrendingUp}
            color="green"
          />
          <StatCard
            title="GeM Percentage (Orders)"
            value={`${gemData?.percentages?.count || 0}%`}
            icon={Award}
            color="indigo"
          />
          <StatCard
            title="GeM Percentage (Amount)"
            value={`${gemData?.percentages?.amount || 0}%`}
            icon={Award}
            color="indigo"
          />
        </div>

        {/* GeM Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* GeM Category Distribution */}
          <div className="card">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">
              GeM Category Distribution
            </h4>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={gemCategoryData}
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
                  {gemCategoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* GeM Monthly Trend */}
          <div className="card">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">
              GeM Monthly Trend
            </h4>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={gemMonthlyData}>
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
                <Bar dataKey="amount" fill="#10b981" name="Amount" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* GeM Categories Table */}
        <div className="card">
          <h4 className="text-lg font-semibold text-gray-900 mb-4">
            GeM Procurement by Category
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Order Count
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Amount
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {gemData?.byCategory?.map((category, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {category?._id || 'Unknown'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {category?.count || 0}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                      {formatCurrency(category?.amount || 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {(!gemData?.byCategory || gemData.byCategory.length === 0) && (
              <div className="text-center py-12">
                <p className="text-gray-500">No GeM procurement data available</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MSEGeM;

