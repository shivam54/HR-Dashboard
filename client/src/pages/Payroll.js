import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { Plus, Download, Filter, Calendar } from 'lucide-react';
import { api } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const Payroll = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  const { data, isLoading, refetch } = useQuery(
    ['payroll', searchTerm, statusFilter, dateRange],
    async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.append('employeeId', searchTerm);
      if (statusFilter) params.append('status', statusFilter);
      if (dateRange.start) params.append('startDate', dateRange.start);
      if (dateRange.end) params.append('endDate', dateRange.end);
      
      const response = await api.get(`/payroll?${params.toString()}`);
      return response.data;
    }
  );

  if (isLoading) {
    return <LoadingSpinner size="lg" className="py-12" />;
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return 'badge-default';
      case 'pending':
        return 'badge-secondary';
      case 'paid':
        return 'badge-default';
      case 'cancelled':
        return 'badge-destructive';
      default:
        return 'badge-outline';
    }
  };

  return (
    <div className="animate-fade-in-up" style={{ padding: '1.5rem 0' }}>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="page-title">
              💰 Payroll Management
            </h1>
            <p className="page-subtitle">
              Manage employee payroll records and processing
            </p>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="btn-professional" style={{ backgroundColor: '#6b7280' }}>
              <Download size={16} />
              Export
            </button>
            <button className="btn-professional">
              <Plus size={16} />
              Process Payroll
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="professional-card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'end' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
              Employee ID
            </label>
            <input
              type="text"
              placeholder="Search by employee ID..."
              className="professional-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
              Status
            </label>
            <select
              className="professional-input"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Status</option>
              <option value="draft">Draft</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="paid">Paid</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
              Start Date
            </label>
            <input
              type="date"
              className="professional-input"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
              End Date
            </label>
            <input
              type="date"
              className="professional-input"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* Payroll Table */}
      <div className="professional-card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="professional-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Pay Period</th>
                <th>Pay Date</th>
                <th>Base Salary</th>
                <th>Overtime</th>
                <th>Total Earnings</th>
                <th>Deductions</th>
                <th>Net Pay</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody className="table-body">
              {data?.payrolls?.map((payroll) => (
                <tr key={payroll._id} className="table-row">
                  <td className="table-cell">
                    <div>
                      <div className="font-medium">
                        {payroll.employee.personalInfo.firstName} {payroll.employee.personalInfo.lastName}
                      </div>
                      <div className="text-sm text-gray-500">
                        {payroll.employee.employeeId}
                      </div>
                    </div>
                  </td>
                  <td className="table-cell">
                    <div className="text-sm">
                      {new Date(payroll.payPeriod.startDate).toLocaleDateString()} - {new Date(payroll.payPeriod.endDate).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="table-cell">
                    {new Date(payroll.payPeriod.payDate).toLocaleDateString()}
                  </td>
                  <td className="table-cell">
                    ${payroll.earnings.baseSalary.toFixed(2)}
                  </td>
                  <td className="table-cell">
                    ${payroll.earnings.overtime.amount.toFixed(2)}
                  </td>
                  <td className="table-cell font-medium">
                    ${payroll.earnings.totalEarnings.toFixed(2)}
                  </td>
                  <td className="table-cell">
                    ${payroll.deductions.totalDeductions.toFixed(2)}
                  </td>
                  <td className="table-cell font-bold text-green-600">
                    ${payroll.netPay.toFixed(2)}
                  </td>
                  <td className="table-cell">
                    <span className={`badge ${getStatusColor(payroll.status)}`}>
                      {payroll.status}
                    </span>
                  </td>
                  <td className="table-cell">
                    <div className="flex space-x-2">
                      <button className="text-blue-600 hover:text-blue-800 text-sm">
                        View
                      </button>
                      <button className="text-green-600 hover:text-green-800 text-sm">
                        PDF
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Total Payroll</h3>
          <p className="text-3xl font-bold text-green-600">
            ${data?.payrolls?.reduce((sum, payroll) => sum + payroll.netPay, 0).toFixed(2) || '0.00'}
          </p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Pending Approval</h3>
          <p className="text-3xl font-bold text-yellow-600">
            {data?.payrolls?.filter(p => p.status === 'pending').length || 0}
          </p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Processed This Month</h3>
          <p className="text-3xl font-bold text-blue-600">
            {data?.payrolls?.filter(p => p.status === 'paid').length || 0}
          </p>
        </div>
      </div>

      {/* Pagination */}
      {data?.pagination && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-700">
            Showing {((data.pagination.current - 1) * 10) + 1} to{' '}
            {Math.min(data.pagination.current * 10, data.pagination.total)} of{' '}
            {data.pagination.total} results
          </div>
          <div className="flex space-x-2">
            <button
              disabled={data.pagination.current === 1}
              className="btn btn-outline btn-sm"
            >
              Previous
            </button>
            <button
              disabled={data.pagination.current === data.pagination.pages}
              className="btn btn-outline btn-sm"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Payroll;
