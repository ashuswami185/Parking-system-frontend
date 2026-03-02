import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { formatCurrency, formatDate, exportToCSV, exportToPDF } from '../utils/exportUtils';
import StatusBadge from '../components/StatusBadge';
import toast from 'react-hot-toast';
import {
  Plus,
  Search,
  Filter,
  Download,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Eye,
} from 'lucide-react';

const Procurements = () => {
  const { user, isAdmin, isVendor } = useAuth();
  const [procurements, setProcurements] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedProcurement, setSelectedProcurement] = useState(null);
  const [viewMode, setViewMode] = useState(false);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    isMSE: '',
    isGeM: '',
  });

  const [formData, setFormData] = useState({
    itemName: '',
    description: '',
    vendorName: '',
    amount: '',
    quantity: '',
    category: '',
    isMSE: false,
    isGeM: false,
    gemOrderId: '',
    procurementDate: new Date().toISOString().split('T')[0],
    deliveryDate: '',
    remarks: '',
  });

  useEffect(() => {
    fetchProcurements();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [filters, procurements]);

  const fetchProcurements = async () => {
    try {
      const response = await api.get('/procurements');
      setProcurements(response.data.data);
      setFilteredData(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch procurements');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...procurements];

    if (filters.search) {
      filtered = filtered.filter(
        (p) =>
          p.itemName.toLowerCase().includes(filters.search.toLowerCase()) ||
          p.vendorName.toLowerCase().includes(filters.search.toLowerCase()) ||
          p.purchaseId.toLowerCase().includes(filters.search.toLowerCase())
      );
    }

    if (filters.status) {
      filtered = filtered.filter((p) => p.status === filters.status);
    }

    if (filters.isMSE !== '') {
      filtered = filtered.filter((p) => p.isMSE === (filters.isMSE === 'true'));
    }

    if (filters.isGeM !== '') {
      filtered = filtered.filter((p) => p.isGeM === (filters.isGeM === 'true'));
    }

    setFilteredData(filtered);
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      status: '',
      isMSE: '',
      isGeM: '',
    });
  };

  const handleInputChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({
      ...formData,
      [e.target.name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (selectedProcurement) {
        await api.put(`/procurements/${selectedProcurement._id}`, formData);
        toast.success('Procurement updated successfully');
      } else {
        await api.post('/procurements', formData);
        toast.success('Procurement created successfully');
      }

      setShowModal(false);
      resetForm();
      fetchProcurements();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (procurement) => {
    setSelectedProcurement(procurement);
    setFormData({
      itemName: procurement.itemName,
      description: procurement.description || '',
      vendorName: procurement.vendorName,
      amount: procurement.amount,
      quantity: procurement.quantity,
      category: procurement.category,
      isMSE: procurement.isMSE,
      isGeM: procurement.isGeM,
      gemOrderId: procurement.gemOrderId || '',
      procurementDate: procurement.procurementDate.split('T')[0],
      deliveryDate: procurement.deliveryDate ? procurement.deliveryDate.split('T')[0] : '',
      remarks: procurement.remarks || '',
    });
    setViewMode(false);
    setShowModal(true);
  };

  const handleView = (procurement) => {
    setSelectedProcurement(procurement);
    setViewMode(true);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this procurement?')) {
      return;
    }

    try {
      await api.delete(`/procurements/${id}`);
      toast.success('Procurement deleted successfully');
      fetchProcurements();
    } catch (error) {
      toast.error('Failed to delete procurement');
    }
  };

  const handleStatusUpdate = async (id, status) => {
    const remarks = prompt('Enter remarks (optional):');

    try {
      await api.put(`/procurements/${id}/status`, { status, remarks });
      toast.success(`Procurement ${status} successfully`);
      fetchProcurements();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const resetForm = () => {
    setFormData({
      itemName: '',
      description: '',
      vendorName: '',
      amount: '',
      quantity: '',
      category: '',
      isMSE: false,
      isGeM: false,
      gemOrderId: '',
      procurementDate: new Date().toISOString().split('T')[0],
      deliveryDate: '',
      remarks: '',
    });
    setSelectedProcurement(null);
    setViewMode(false);
  };

  const handleExportCSV = () => {
    const exportData = filteredData.map((p) => ({
      'Purchase ID': p.purchaseId,
      'Item Name': p.itemName,
      'Vendor': p.vendorName,
      'Amount': p.amount,
      'Quantity': p.quantity,
      'Status': p.status,
      'Category': p.category,
      'MSE': p.isMSE ? 'Yes' : 'No',
      'GeM': p.isGeM ? 'Yes' : 'No',
      'Date': formatDate(p.procurementDate),
    }));

    exportToCSV(exportData, 'procurements');
  };

  const handleExportPDF = () => {
    const exportData = filteredData.map((p) => ({
      'Purchase ID': p.purchaseId,
      'Item': p.itemName,
      'Vendor': p.vendorName,
      'Amount': formatCurrency(p.amount),
      'Status': p.status,
    }));

    exportToPDF(exportData, 'procurements', 'NEEPCO Procurement Report');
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
          <h2 className="text-2xl font-bold text-gray-900">Procurements</h2>
          <p className="text-gray-600 mt-1">
            Manage and track all procurement orders
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleExportCSV} className="btn btn-secondary">
            <Download size={18} />
            <span className="ml-2">CSV</span>
          </button>
          <button onClick={handleExportPDF} className="btn btn-secondary">
            <Download size={18} />
            <span className="ml-2">PDF</span>
          </button>
          {(isAdmin || isVendor) && (
            <button
              onClick={() => {
                resetForm();
                setShowModal(true);
              }}
              className="btn btn-primary"
            >
              <Plus size={18} />
              <span className="ml-2">New Procurement</span>
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="md:col-span-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                className="input pl-10"
                placeholder="Search by item, vendor, or ID..."
              />
            </div>
          </div>

          <select
            name="status"
            value={filters.status}
            onChange={handleFilterChange}
            className="input"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="completed">Completed</option>
            <option value="rejected">Rejected</option>
          </select>

          <select
            name="isMSE"
            value={filters.isMSE}
            onChange={handleFilterChange}
            className="input"
          >
            <option value="">All MSE</option>
            <option value="true">MSE Only</option>
            <option value="false">Non-MSE</option>
          </select>

          <select
            name="isGeM"
            value={filters.isGeM}
            onChange={handleFilterChange}
            className="input"
          >
            <option value="">All GeM</option>
            <option value="true">GeM Only</option>
            <option value="false">Non-GeM</option>
          </select>
        </div>

        {(filters.search || filters.status || filters.isMSE || filters.isGeM) && (
          <div className="mt-3">
            <button onClick={resetFilters} className="text-sm text-blue-600 hover:text-blue-700">
              Clear Filters
            </button>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card bg-blue-50 border border-blue-200">
          <p className="text-sm font-medium text-blue-900">Total</p>
          <p className="text-2xl font-bold text-blue-700">{filteredData.length}</p>
        </div>
        <div className="card bg-yellow-50 border border-yellow-200">
          <p className="text-sm font-medium text-yellow-900">Pending</p>
          <p className="text-2xl font-bold text-yellow-700">
            {filteredData.filter((p) => p.status === 'pending').length}
          </p>
        </div>
        <div className="card bg-green-50 border border-green-200">
          <p className="text-sm font-medium text-green-900">Approved</p>
          <p className="text-2xl font-bold text-green-700">
            {filteredData.filter((p) => p.status === 'approved').length}
          </p>
        </div>
        <div className="card bg-purple-50 border border-purple-200">
          <p className="text-sm font-medium text-purple-900">Total Value</p>
          <p className="text-xl font-bold text-purple-700">
            {formatCurrency(filteredData.reduce((sum, p) => sum + p.amount, 0))}
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Purchase ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Item Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Vendor
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tags
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredData.map((procurement) => (
                <tr key={procurement._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {procurement.purchaseId}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {procurement.itemName}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {procurement.vendorName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                    {formatCurrency(procurement.amount)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StatusBadge status={procurement.status} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex gap-1">
                      {procurement.isMSE && (
                        <span className="badge bg-purple-100 text-purple-800">MSE</span>
                      )}
                      {procurement.isGeM && (
                        <span className="badge bg-indigo-100 text-indigo-800">GeM</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(procurement.procurementDate)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleView(procurement)}
                        className="text-blue-600 hover:text-blue-800"
                        title="View"
                      >
                        <Eye size={18} />
                      </button>
                      
                      {(isAdmin || (isVendor && procurement.status === 'pending')) && (
                        <button
                          onClick={() => handleEdit(procurement)}
                          className="text-green-600 hover:text-green-800"
                          title="Edit"
                        >
                          <Edit size={18} />
                        </button>
                      )}

                      {isAdmin && procurement.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleStatusUpdate(procurement._id, 'approved')}
                            className="text-green-600 hover:text-green-800"
                            title="Approve"
                          >
                            <CheckCircle size={18} />
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(procurement._id, 'rejected')}
                            className="text-red-600 hover:text-red-800"
                            title="Reject"
                          >
                            <XCircle size={18} />
                          </button>
                        </>
                      )}

                      {isAdmin && (
                        <button
                          onClick={() => handleDelete(procurement._id)}
                          className="text-red-600 hover:text-red-800"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredData.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">No procurements found</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                {viewMode
                  ? 'Procurement Details'
                  : selectedProcurement
                  ? 'Edit Procurement'
                  : 'New Procurement'}
              </h3>

              {viewMode ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Purchase ID</p>
                      <p className="font-semibold">{selectedProcurement.purchaseId}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Status</p>
                      <StatusBadge status={selectedProcurement.status} />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Item Name</p>
                      <p className="font-semibold">{selectedProcurement.itemName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Category</p>
                      <p className="font-semibold">{selectedProcurement.category}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Vendor</p>
                      <p className="font-semibold">{selectedProcurement.vendorName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Amount</p>
                      <p className="font-semibold">{formatCurrency(selectedProcurement.amount)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Quantity</p>
                      <p className="font-semibold">{selectedProcurement.quantity}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Date</p>
                      <p className="font-semibold">{formatDate(selectedProcurement.procurementDate)}</p>
                    </div>
                  </div>
                  
                  {selectedProcurement.description && (
                    <div>
                      <p className="text-sm text-gray-600">Description</p>
                      <p className="mt-1">{selectedProcurement.description}</p>
                    </div>
                  )}
                  
                  {selectedProcurement.remarks && (
                    <div>
                      <p className="text-sm text-gray-600">Remarks</p>
                      <p className="mt-1">{selectedProcurement.remarks}</p>
                    </div>
                  )}

                  <div className="flex gap-2">
                    {selectedProcurement.isMSE && (
                      <span className="badge bg-purple-100 text-purple-800">MSE</span>
                    )}
                    {selectedProcurement.isGeM && (
                      <span className="badge bg-indigo-100 text-indigo-800">GeM</span>
                    )}
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Item Name *
                      </label>
                      <input
                        type="text"
                        name="itemName"
                        value={formData.itemName}
                        onChange={handleInputChange}
                        className="input"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Category *
                      </label>
                      <input
                        type="text"
                        name="category"
                        value={formData.category}
                        onChange={handleInputChange}
                        className="input"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Vendor Name *
                      </label>
                      <input
                        type="text"
                        name="vendorName"
                        value={formData.vendorName}
                        onChange={handleInputChange}
                        className="input"
                        required
                        disabled={isVendor}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Amount *
                      </label>
                      <input
                        type="number"
                        name="amount"
                        value={formData.amount}
                        onChange={handleInputChange}
                        className="input"
                        min="0"
                        step="0.01"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Quantity *
                      </label>
                      <input
                        type="number"
                        name="quantity"
                        value={formData.quantity}
                        onChange={handleInputChange}
                        className="input"
                        min="1"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Procurement Date *
                      </label>
                      <input
                        type="date"
                        name="procurementDate"
                        value={formData.procurementDate}
                        onChange={handleInputChange}
                        className="input"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Delivery Date
                      </label>
                      <input
                        type="date"
                        name="deliveryDate"
                        value={formData.deliveryDate}
                        onChange={handleInputChange}
                        className="input"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        GeM Order ID
                      </label>
                      <input
                        type="text"
                        name="gemOrderId"
                        value={formData.gemOrderId}
                        onChange={handleInputChange}
                        className="input"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description
                    </label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      className="input"
                      rows="3"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Remarks
                    </label>
                    <textarea
                      name="remarks"
                      value={formData.remarks}
                      onChange={handleInputChange}
                      className="input"
                      rows="2"
                    />
                  </div>

                  <div className="flex gap-6">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        name="isMSE"
                        checked={formData.isMSE}
                        onChange={handleInputChange}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <span className="text-sm font-medium text-gray-700">
                        MSE Procurement
                      </span>
                    </label>

                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        name="isGeM"
                        checked={formData.isGeM}
                        onChange={handleInputChange}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <span className="text-sm font-medium text-gray-700">
                        GeM Portal Order
                      </span>
                    </label>
                  </div>

                  <div className="flex justify-end gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setShowModal(false);
                        resetForm();
                      }}
                      className="btn btn-secondary"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary">
                      {selectedProcurement ? 'Update' : 'Create'}
                    </button>
                  </div>
                </form>
              )}

              {viewMode && (
                <div className="flex justify-end gap-3 pt-4">
                  <button
                    onClick={() => setShowModal(false)}
                    className="btn btn-secondary"
                  >
                    Close
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Procurements;

