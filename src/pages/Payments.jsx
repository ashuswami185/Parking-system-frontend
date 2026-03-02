import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { formatCurrency, formatDate, exportToCSV, exportToPDF } from '../utils/exportUtils';
import StatusBadge from '../components/StatusBadge';
import toast from 'react-hot-toast';
import {
  Plus,
  Search,
  Download,
  Edit,
  Trash2,
  Eye,
  CheckCircle,
} from 'lucide-react';

const Payments = () => {
  const { user, isAdmin } = useAuth();
  const [payments, setPayments] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [viewMode, setViewMode] = useState(false);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
  });

  const [formData, setFormData] = useState({
    vendorId: '',
    vendorName: '',
    invoiceNo: '',
    amount: '',
    paymentMode: 'bank_transfer',
    transactionId: '',
    invoiceDate: new Date().toISOString().split('T')[0],
    dueDate: '',
    remarks: '',
  });

  useEffect(() => {
    fetchPayments();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [filters, payments]);

  const fetchPayments = async () => {
    try {
      const response = await api.get('/payments');
      setPayments(response.data.data);
      setFilteredData(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch payments');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...payments];

    if (filters.search) {
      filtered = filtered.filter(
        (p) =>
          p.vendorName.toLowerCase().includes(filters.search.toLowerCase()) ||
          p.invoiceNo.toLowerCase().includes(filters.search.toLowerCase())
      );
    }

    if (filters.status) {
      filtered = filtered.filter((p) => p.paymentStatus === filters.status);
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
    });
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (selectedPayment) {
        await api.put(`/payments/${selectedPayment._id}`, formData);
        toast.success('Payment updated successfully');
      } else {
        await api.post('/payments', formData);
        toast.success('Payment created successfully');
      }

      setShowModal(false);
      resetForm();
      fetchPayments();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (payment) => {
    setSelectedPayment(payment);
    setFormData({
      vendorId: payment.vendorId?._id || '',
      vendorName: payment.vendorName,
      invoiceNo: payment.invoiceNo,
      amount: payment.amount,
      paymentMode: payment.paymentMode,
      transactionId: payment.transactionId || '',
      invoiceDate: payment.invoiceDate.split('T')[0],
      dueDate: payment.dueDate.split('T')[0],
      remarks: payment.remarks || '',
    });
    setViewMode(false);
    setShowModal(true);
  };

  const handleView = (payment) => {
    setSelectedPayment(payment);
    setViewMode(true);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this payment?')) {
      return;
    }

    try {
      await api.delete(`/payments/${id}`);
      toast.success('Payment deleted successfully');
      fetchPayments();
    } catch (error) {
      toast.error('Failed to delete payment');
    }
  };

  const handleStatusUpdate = async (id, paymentStatus) => {
    const transactionId = paymentStatus === 'completed' 
      ? prompt('Enter Transaction ID:') 
      : '';
    
    if (paymentStatus === 'completed' && !transactionId) {
      return;
    }

    const remarks = prompt('Enter remarks (optional):');

    try {
      await api.put(`/payments/${id}/status`, { 
        paymentStatus, 
        transactionId, 
        remarks 
      });
      toast.success(`Payment ${paymentStatus} successfully`);
      fetchPayments();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const resetForm = () => {
    setFormData({
      vendorId: '',
      vendorName: '',
      invoiceNo: '',
      amount: '',
      paymentMode: 'bank_transfer',
      transactionId: '',
      invoiceDate: new Date().toISOString().split('T')[0],
      dueDate: '',
      remarks: '',
    });
    setSelectedPayment(null);
    setViewMode(false);
  };

  const handleExportCSV = () => {
    const exportData = filteredData.map((p) => ({
      'Invoice No': p.invoiceNo,
      'Vendor': p.vendorName,
      'Amount': p.amount,
      'Status': p.paymentStatus,
      'Mode': p.paymentMode,
      'Invoice Date': formatDate(p.invoiceDate),
      'Due Date': formatDate(p.dueDate),
      'Payment Date': p.paymentDate ? formatDate(p.paymentDate) : 'N/A',
    }));

    exportToCSV(exportData, 'payments');
  };

  const handleExportPDF = () => {
    const exportData = filteredData.map((p) => ({
      'Invoice': p.invoiceNo,
      'Vendor': p.vendorName,
      'Amount': formatCurrency(p.amount),
      'Status': p.paymentStatus,
    }));

    exportToPDF(exportData, 'payments', 'NEEPCO Payment Report');
  };

  const isOverdue = (dueDate, status) => {
    if (status === 'completed') return false;
    return new Date(dueDate) < new Date();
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
          <h2 className="text-2xl font-bold text-gray-900">Payments</h2>
          <p className="text-gray-600 mt-1">Track and manage vendor payments</p>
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
          {isAdmin && (
            <button
              onClick={() => {
                resetForm();
                setShowModal(true);
              }}
              className="btn btn-primary"
            >
              <Plus size={18} />
              <span className="ml-2">New Payment</span>
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                className="input pl-10"
                placeholder="Search by vendor or invoice..."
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
            <option value="processing">Processing</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        {(filters.search || filters.status) && (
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
          <p className="text-sm font-medium text-blue-900">Total Payments</p>
          <p className="text-2xl font-bold text-blue-700">{filteredData.length}</p>
        </div>
        <div className="card bg-yellow-50 border border-yellow-200">
          <p className="text-sm font-medium text-yellow-900">Pending</p>
          <p className="text-2xl font-bold text-yellow-700">
            {filteredData.filter((p) => p.paymentStatus === 'pending').length}
          </p>
          <p className="text-sm text-yellow-600 mt-1">
            {formatCurrency(
              filteredData
                .filter((p) => p.paymentStatus === 'pending')
                .reduce((sum, p) => sum + p.amount, 0)
            )}
          </p>
        </div>
        <div className="card bg-green-50 border border-green-200">
          <p className="text-sm font-medium text-green-900">Completed</p>
          <p className="text-2xl font-bold text-green-700">
            {filteredData.filter((p) => p.paymentStatus === 'completed').length}
          </p>
        </div>
        <div className="card bg-red-50 border border-red-200">
          <p className="text-sm font-medium text-red-900">Overdue</p>
          <p className="text-2xl font-bold text-red-700">
            {filteredData.filter((p) => isOverdue(p.dueDate, p.paymentStatus)).length}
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
                  Invoice No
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
                  Payment Mode
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Due Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredData.map((payment) => (
                <tr key={payment._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {payment.invoiceNo}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {payment.vendorName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                    {formatCurrency(payment.amount)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StatusBadge status={payment.paymentStatus} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 uppercase">
                    {payment.paymentMode.replace('_', ' ')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span
                      className={
                        isOverdue(payment.dueDate, payment.paymentStatus)
                          ? 'text-red-600 font-semibold'
                          : 'text-gray-500'
                      }
                    >
                      {formatDate(payment.dueDate)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleView(payment)}
                        className="text-blue-600 hover:text-blue-800"
                        title="View"
                      >
                        <Eye size={18} />
                      </button>

                      {isAdmin && (
                        <>
                          <button
                            onClick={() => handleEdit(payment)}
                            className="text-green-600 hover:text-green-800"
                            title="Edit"
                          >
                            <Edit size={18} />
                          </button>

                          {payment.paymentStatus !== 'completed' && (
                            <button
                              onClick={() => handleStatusUpdate(payment._id, 'completed')}
                              className="text-green-600 hover:text-green-800"
                              title="Mark as Completed"
                            >
                              <CheckCircle size={18} />
                            </button>
                          )}

                          <button
                            onClick={() => handleDelete(payment._id)}
                            className="text-red-600 hover:text-red-800"
                            title="Delete"
                          >
                            <Trash2 size={18} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredData.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">No payments found</p>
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
                  ? 'Payment Details'
                  : selectedPayment
                  ? 'Edit Payment'
                  : 'New Payment'}
              </h3>

              {viewMode ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Invoice Number</p>
                      <p className="font-semibold">{selectedPayment.invoiceNo}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Status</p>
                      <StatusBadge status={selectedPayment.paymentStatus} />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Vendor</p>
                      <p className="font-semibold">{selectedPayment.vendorName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Amount</p>
                      <p className="font-semibold">{formatCurrency(selectedPayment.amount)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Payment Mode</p>
                      <p className="font-semibold uppercase">
                        {selectedPayment.paymentMode.replace('_', ' ')}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Transaction ID</p>
                      <p className="font-semibold">
                        {selectedPayment.transactionId || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Invoice Date</p>
                      <p className="font-semibold">{formatDate(selectedPayment.invoiceDate)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Due Date</p>
                      <p className="font-semibold">{formatDate(selectedPayment.dueDate)}</p>
                    </div>
                    {selectedPayment.paymentDate && (
                      <div>
                        <p className="text-sm text-gray-600">Payment Date</p>
                        <p className="font-semibold">
                          {formatDate(selectedPayment.paymentDate)}
                        </p>
                      </div>
                    )}
                  </div>

                  {selectedPayment.remarks && (
                    <div>
                      <p className="text-sm text-gray-600">Remarks</p>
                      <p className="mt-1">{selectedPayment.remarks}</p>
                    </div>
                  )}
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Invoice Number *
                      </label>
                      <input
                        type="text"
                        name="invoiceNo"
                        value={formData.invoiceNo}
                        onChange={handleInputChange}
                        className="input"
                        required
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
                        Payment Mode *
                      </label>
                      <select
                        name="paymentMode"
                        value={formData.paymentMode}
                        onChange={handleInputChange}
                        className="input"
                        required
                      >
                        <option value="bank_transfer">Bank Transfer</option>
                        <option value="cheque">Cheque</option>
                        <option value="online">Online</option>
                        <option value="rtgs">RTGS</option>
                        <option value="neft">NEFT</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Transaction ID
                      </label>
                      <input
                        type="text"
                        name="transactionId"
                        value={formData.transactionId}
                        onChange={handleInputChange}
                        className="input"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Invoice Date *
                      </label>
                      <input
                        type="date"
                        name="invoiceDate"
                        value={formData.invoiceDate}
                        onChange={handleInputChange}
                        className="input"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Due Date *
                      </label>
                      <input
                        type="date"
                        name="dueDate"
                        value={formData.dueDate}
                        onChange={handleInputChange}
                        className="input"
                        required
                      />
                    </div>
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
                      rows="3"
                    />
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
                      {selectedPayment ? 'Update' : 'Create'}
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

export default Payments;

