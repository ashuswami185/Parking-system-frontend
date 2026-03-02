import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { formatCurrency, formatDateTime, exportToPDF } from '../utils/exportUtils';
import { FileText, Download, Activity, Calendar } from 'lucide-react';

const Reports = () => {
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    action: '',
    module: '',
    startDate: '',
    endDate: '',
  });

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  const fetchAuditLogs = async () => {
    try {
      const response = await api.get('/reports/audit-logs', { params: filters });
      setAuditLogs(response.data.data);
    } catch (error) {
      console.error('Error fetching audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const handleApplyFilters = () => {
    setLoading(true);
    fetchAuditLogs();
  };

  const handleResetFilters = () => {
    setFilters({
      action: '',
      module: '',
      startDate: '',
      endDate: '',
    });
    setLoading(true);
    fetchAuditLogs();
  };

  const handleExportAuditLog = () => {
    const exportData = auditLogs.map((log) => ({
      'User': log.userName,
      'Action': log.action,
      'Module': log.module,
      'Details': log.details?.substring(0, 50) || 'N/A',
      'IP Address': log.ipAddress || 'N/A',
      'Timestamp': formatDateTime(log.timestamp),
    }));

    exportToPDF(exportData, 'audit-log-report', 'NEEPCO Audit Log Report');
  };

  const getActionColor = (action) => {
    if (action.includes('delete')) return 'text-red-600 bg-red-50';
    if (action.includes('create')) return 'text-green-600 bg-green-50';
    if (action.includes('update')) return 'text-blue-600 bg-blue-50';
    if (action.includes('approve')) return 'text-green-600 bg-green-50';
    if (action.includes('reject')) return 'text-red-600 bg-red-50';
    return 'text-gray-600 bg-gray-50';
  };

  const getModuleColor = (module) => {
    const colors = {
      auth: 'bg-purple-100 text-purple-800',
      procurement: 'bg-blue-100 text-blue-800',
      payment: 'bg-green-100 text-green-800',
      user: 'bg-yellow-100 text-yellow-800',
      report: 'bg-indigo-100 text-indigo-800',
    };
    return colors[module] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Reports & Audit Logs</h2>
          <p className="text-gray-600 mt-1">
            Track all system activities and generate reports
          </p>
        </div>
        <button onClick={handleExportAuditLog} className="btn btn-primary">
          <Download size={18} />
          <span className="ml-2">Export Audit Log</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card bg-blue-50 border border-blue-200">
          <div className="flex items-center gap-3">
            <Activity className="h-8 w-8 text-blue-600" />
            <div>
              <p className="text-sm font-medium text-blue-900">Total Activities</p>
              <p className="text-2xl font-bold text-blue-700">{auditLogs.length}</p>
            </div>
          </div>
        </div>

        <div className="card bg-green-50 border border-green-200">
          <div className="flex items-center gap-3">
            <FileText className="h-8 w-8 text-green-600" />
            <div>
              <p className="text-sm font-medium text-green-900">Procurement Actions</p>
              <p className="text-2xl font-bold text-green-700">
                {auditLogs.filter((log) => log.module === 'procurement').length}
              </p>
            </div>
          </div>
        </div>

        <div className="card bg-yellow-50 border border-yellow-200">
          <div className="flex items-center gap-3">
            <FileText className="h-8 w-8 text-yellow-600" />
            <div>
              <p className="text-sm font-medium text-yellow-900">Payment Actions</p>
              <p className="text-2xl font-bold text-yellow-700">
                {auditLogs.filter((log) => log.module === 'payment').length}
              </p>
            </div>
          </div>
        </div>

        <div className="card bg-purple-50 border border-purple-200">
          <div className="flex items-center gap-3">
            <FileText className="h-8 w-8 text-purple-600" />
            <div>
              <p className="text-sm font-medium text-purple-900">User Actions</p>
              <p className="text-2xl font-bold text-purple-700">
                {auditLogs.filter((log) => log.module === 'user').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="h-5 w-5 text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900">Filter Audit Logs</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Action
            </label>
            <select
              name="action"
              value={filters.action}
              onChange={handleFilterChange}
              className="input"
            >
              <option value="">All Actions</option>
              <option value="login">Login</option>
              <option value="logout">Logout</option>
              <option value="create_procurement">Create Procurement</option>
              <option value="update_procurement">Update Procurement</option>
              <option value="delete_procurement">Delete Procurement</option>
              <option value="approve_procurement">Approve Procurement</option>
              <option value="create_payment">Create Payment</option>
              <option value="update_payment">Update Payment</option>
              <option value="delete_payment">Delete Payment</option>
              <option value="create_user">Create User</option>
              <option value="update_user">Update User</option>
              <option value="delete_user">Delete User</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Module
            </label>
            <select
              name="module"
              value={filters.module}
              onChange={handleFilterChange}
              className="input"
            >
              <option value="">All Modules</option>
              <option value="auth">Authentication</option>
              <option value="procurement">Procurement</option>
              <option value="payment">Payment</option>
              <option value="user">User Management</option>
              <option value="report">Reports</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Start Date
            </label>
            <input
              type="date"
              name="startDate"
              value={filters.startDate}
              onChange={handleFilterChange}
              className="input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              End Date
            </label>
            <input
              type="date"
              name="endDate"
              value={filters.endDate}
              onChange={handleFilterChange}
              className="input"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-4">
          <button onClick={handleApplyFilters} className="btn btn-primary">
            Apply Filters
          </button>
          <button onClick={handleResetFilters} className="btn btn-secondary">
            Reset Filters
          </button>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Timestamp
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Module
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Action
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  IP Address
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {auditLogs.map((log) => (
                <tr key={log._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDateTime(log.timestamp)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {log.userName}
                    </div>
                    <div className="text-xs text-gray-500">
                      {log.userId?.email}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`badge ${getModuleColor(log.module)}`}>
                      {log.module}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getActionColor(log.action)}`}>
                      {log.action.replace(/_/g, ' ').toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                    {log.details || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {log.ipAddress || 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {auditLogs.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">No audit logs found</p>
            </div>
          )}
        </div>
      </div>

      {/* Summary Section */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Activity Summary
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-900 font-medium">Most Active User</p>
            <p className="text-lg font-semibold text-blue-700 mt-1">
              {auditLogs[0]?.userName || 'N/A'}
            </p>
          </div>
          <div className="p-4 bg-green-50 rounded-lg">
            <p className="text-sm text-green-900 font-medium">Most Common Action</p>
            <p className="text-lg font-semibold text-green-700 mt-1">
              {auditLogs[0]?.action?.replace(/_/g, ' ').toUpperCase() || 'N/A'}
            </p>
          </div>
          <div className="p-4 bg-purple-50 rounded-lg">
            <p className="text-sm text-purple-900 font-medium">Most Active Module</p>
            <p className="text-lg font-semibold text-purple-700 mt-1 capitalize">
              {auditLogs[0]?.module || 'N/A'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;

