import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { Plus, Search, Filter, AlertTriangle, Clock, CheckCircle, X, Save, Calendar, User, FileText } from 'lucide-react';
import { api } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const Incidents = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [showReportForm, setShowReportForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    severity: '',
    location: '',
    reportedBy: '',
    incidentDate: '',
    witnesses: ''
  });

  const { data, isLoading, refetch } = useQuery(
    ['incidents', searchTerm, statusFilter, categoryFilter, severityFilter],
    async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (statusFilter) params.append('status', statusFilter);
      if (categoryFilter) params.append('category', categoryFilter);
      if (severityFilter) params.append('severity', severityFilter);
      
      const response = await api.get(`/incidents?${params.toString()}`);
      return response.data;
    }
  );

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      // Here you would normally submit to your API
      console.log('Submitting incident report:', formData);
      alert('Incident report submitted successfully!');
      setShowReportForm(false);
      setFormData({
        title: '',
        description: '',
        category: '',
        severity: '',
        location: '',
        reportedBy: '',
        incidentDate: '',
        witnesses: ''
      });
      refetch(); // Refresh the incidents list
    } catch (error) {
      console.error('Error submitting incident:', error);
      alert('Error submitting incident report. Please try again.');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  if (isLoading) {
    return <LoadingSpinner size="lg" className="py-12" />;
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'reported':
        return 'badge-secondary';
      case 'under-investigation':
        return 'badge-outline';
      case 'resolved':
        return 'badge-default';
      case 'closed':
        return 'badge-default';
      case 'escalated':
        return 'badge-destructive';
      default:
        return 'badge-outline';
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'low':
        return 'text-green-600 bg-green-100';
      case 'medium':
        return 'text-yellow-600 bg-yellow-100';
      case 'high':
        return 'text-orange-600 bg-orange-100';
      case 'critical':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="animate-fade-in-up" style={{ padding: '1.5rem 0' }}>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="page-title">
              ⚠️ Incident Management
            </h1>
            <p className="page-subtitle">
              Track and manage workplace incidents and investigations
            </p>
          </div>
          <button 
            className="btn-professional"
            onClick={() => setShowReportForm(true)}
          >
            <Plus size={16} />
            Report Incident
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="stats-card">
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ padding: '1rem', borderRadius: '1rem', background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '4rem', height: '4rem', boxShadow: '0 8px 16px #3b82f640' }}>
              <AlertTriangle size={24} color="white" />
            </div>
            <div style={{ marginLeft: '1rem' }}>
              <p style={{ fontSize: '0.875rem', fontWeight: '600', color: '#6b7280', marginBottom: '0.25rem' }}>Total Incidents</p>
              <p style={{ fontSize: '1.5rem', fontWeight: '800', color: '#111827' }}>
                {data?.pagination?.total || 0}
              </p>
            </div>
          </div>
        </div>
        <div className="stats-card">
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ padding: '1rem', borderRadius: '1rem', background: 'linear-gradient(135deg, #f59e0b, #d97706)', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '4rem', height: '4rem', boxShadow: '0 8px 16px #f59e0b40' }}>
              <Clock size={24} color="white" />
            </div>
            <div style={{ marginLeft: '1rem' }}>
              <p style={{ fontSize: '0.875rem', fontWeight: '600', color: '#6b7280', marginBottom: '0.25rem' }}>Under Investigation</p>
              <p style={{ fontSize: '1.5rem', fontWeight: '800', color: '#111827' }}>
                {data?.incidents?.filter(i => i.status === 'under-investigation').length || 0}
              </p>
            </div>
          </div>
        </div>
        <div className="stats-card">
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ padding: '1rem', borderRadius: '1rem', background: 'linear-gradient(135deg, #10b981, #059669)', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '4rem', height: '4rem', boxShadow: '0 8px 16px #10b98140' }}>
              <CheckCircle size={24} color="white" />
            </div>
            <div style={{ marginLeft: '1rem' }}>
              <p style={{ fontSize: '0.875rem', fontWeight: '600', color: '#6b7280', marginBottom: '0.25rem' }}>Resolved</p>
              <p style={{ fontSize: '1.5rem', fontWeight: '800', color: '#111827' }}>
                {data?.incidents?.filter(i => i.status === 'resolved').length || 0}
              </p>
            </div>
          </div>
        </div>
        <div className="stats-card">
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ padding: '1rem', borderRadius: '1rem', background: 'linear-gradient(135deg, #ef4444, #dc2626)', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '4rem', height: '4rem', boxShadow: '0 8px 16px #ef444440' }}>
              <AlertTriangle size={24} color="white" />
            </div>
            <div style={{ marginLeft: '1rem' }}>
              <p style={{ fontSize: '0.875rem', fontWeight: '600', color: '#6b7280', marginBottom: '0.25rem' }}>Critical</p>
              <p style={{ fontSize: '1.5rem', fontWeight: '800', color: '#111827' }}>
                {data?.incidents?.filter(i => i.severity === 'critical').length || 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="professional-card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'end' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
              Search
            </label>
            <div style={{ position: 'relative' }}>
              <Search style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', height: '1.25rem', width: '1.25rem', color: '#9ca3af' }} />
              <input
                type="text"
                placeholder="Search incidents..."
                className="professional-input"
                style={{ paddingLeft: '2.5rem' }}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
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
              <option value="reported">Reported</option>
              <option value="under-investigation">Under Investigation</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
              <option value="escalated">Escalated</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
              Category
            </label>
            <select
              className="professional-input"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">All Categories</option>
              <option value="workplace-harassment">Workplace Harassment</option>
              <option value="discrimination">Discrimination</option>
              <option value="safety-violation">Safety Violation</option>
              <option value="policy-violation">Policy Violation</option>
              <option value="theft">Theft</option>
              <option value="fraud">Fraud</option>
              <option value="conflict">Conflict</option>
              <option value="performance-issue">Performance Issue</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
              Severity
            </label>
            <select
              className="professional-input"
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
            >
              <option value="">All Severity</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
        </div>
      </div>

      {/* Incidents Table */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table">
            <thead className="table-header">
              <tr>
                <th className="table-head">Incident ID</th>
                <th className="table-head">Title</th>
                <th className="table-head">Category</th>
                <th className="table-head">Severity</th>
                <th className="table-head">Status</th>
                <th className="table-head">Reported By</th>
                <th className="table-head">Reported Date</th>
                <th className="table-head">Assigned To</th>
                <th className="table-head">Actions</th>
              </tr>
            </thead>
            <tbody className="table-body">
              {data?.incidents?.map((incident) => (
                <tr key={incident._id} className="table-row">
                  <td className="table-cell font-medium">
                    {incident.incidentId}
                  </td>
                  <td className="table-cell">
                    <div className="max-w-xs truncate">
                      {incident.title}
                    </div>
                  </td>
                  <td className="table-cell">
                    <span className="badge badge-outline">
                      {incident.category.replace('-', ' ')}
                    </span>
                  </td>
                  <td className="table-cell">
                    <span className={`badge ${getSeverityColor(incident.severity)}`}>
                      {incident.severity}
                    </span>
                  </td>
                  <td className="table-cell">
                    <span className={`badge ${getStatusColor(incident.status)}`}>
                      {incident.status}
                    </span>
                  </td>
                  <td className="table-cell">
                    {incident.reportedBy?.personalInfo?.firstName} {incident.reportedBy?.personalInfo?.lastName}
                  </td>
                  <td className="table-cell">
                    {new Date(incident.reportedAt).toLocaleDateString()}
                  </td>
                  <td className="table-cell">
                    {incident.assignedTo?.investigator?.personalInfo?.firstName} {incident.assignedTo?.investigator?.personalInfo?.lastName}
                  </td>
                  <td className="table-cell">
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button 
                        style={{ color: '#2563eb', fontSize: '0.875rem', cursor: 'pointer', background: 'none', border: 'none', padding: '0.25rem' }}
                        onClick={() => alert(`View incident: ${incident.incidentId}`)}
                        onMouseOver={(e) => e.target.style.color = '#1d4ed8'}
                        onMouseOut={(e) => e.target.style.color = '#2563eb'}
                      >
                        View
                      </button>
                      <button 
                        style={{ color: '#16a34a', fontSize: '0.875rem', cursor: 'pointer', background: 'none', border: 'none', padding: '0.25rem' }}
                        onClick={() => alert(`Edit incident: ${incident.incidentId}`)}
                        onMouseOver={(e) => e.target.style.color = '#15803d'}
                        onMouseOut={(e) => e.target.style.color = '#16a34a'}
                      >
                        Edit
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              disabled={data.pagination.current === 1}
              style={{
                padding: '0.5rem 1rem',
                border: '1px solid #d1d5db',
                borderRadius: '0.375rem',
                backgroundColor: data.pagination.current === 1 ? '#f3f4f6' : 'white',
                color: data.pagination.current === 1 ? '#9ca3af' : '#374151',
                cursor: data.pagination.current === 1 ? 'not-allowed' : 'pointer',
                fontSize: '0.875rem'
              }}
              onClick={() => {
                if (data.pagination.current > 1) {
                  alert('Previous page clicked! This would load the previous page of incidents.');
                }
              }}
            >
              Previous
            </button>
            <button
              disabled={data.pagination.current === data.pagination.pages}
              style={{
                padding: '0.5rem 1rem',
                border: '1px solid #d1d5db',
                borderRadius: '0.375rem',
                backgroundColor: data.pagination.current === data.pagination.pages ? '#f3f4f6' : 'white',
                color: data.pagination.current === data.pagination.pages ? '#9ca3af' : '#374151',
                cursor: data.pagination.current === data.pagination.pages ? 'not-allowed' : 'pointer',
                fontSize: '0.875rem'
              }}
              onClick={() => {
                if (data.pagination.current < data.pagination.pages) {
                  alert('Next page clicked! This would load the next page of incidents.');
                }
              }}
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Report Incident Modal */}
      {showReportForm && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1rem'
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '1rem',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            width: '100%',
            maxWidth: '600px',
            maxHeight: '90vh',
            overflow: 'auto'
          }}>
            {/* Modal Header */}
            <div style={{
              padding: '1.5rem',
              borderBottom: '1px solid #e5e7eb',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{
                  padding: '0.5rem',
                  borderRadius: '0.5rem',
                  background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <AlertTriangle size={20} color="white" />
                </div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#111827', margin: 0 }}>
                  Report New Incident
                </h2>
              </div>
              <button
                onClick={() => setShowReportForm(false)}
                style={{
                  padding: '0.5rem',
                  borderRadius: '0.5rem',
                  border: 'none',
                  background: '#f3f4f6',
                  color: '#6b7280',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onMouseOver={(e) => {
                  e.target.style.background = '#e5e7eb';
                  e.target.style.color = '#374151';
                }}
                onMouseOut={(e) => {
                  e.target.style.background = '#f3f4f6';
                  e.target.style.color = '#6b7280';
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleFormSubmit} style={{ padding: '1.5rem' }}>
              <div style={{ display: 'grid', gap: '1.5rem' }}>
                {/* Title */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                    <FileText size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
                    Incident Title *
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    className="professional-input"
                    placeholder="Brief description of the incident"
                    required
                  />
                </div>

                {/* Description */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                    Detailed Description *
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    className="professional-input"
                    style={{ minHeight: '100px', resize: 'vertical' }}
                    placeholder="Provide a detailed description of what happened, when, and where..."
                    required
                  />
                </div>

                {/* Category and Severity */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                      Category *
                    </label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      className="professional-input"
                      required
                    >
                      <option value="">Select Category</option>
                      <option value="workplace-harassment">Workplace Harassment</option>
                      <option value="discrimination">Discrimination</option>
                      <option value="safety-violation">Safety Violation</option>
                      <option value="policy-violation">Policy Violation</option>
                      <option value="theft">Theft</option>
                      <option value="fraud">Fraud</option>
                      <option value="conflict">Conflict</option>
                      <option value="performance-issue">Performance Issue</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                      Severity *
                    </label>
                    <select
                      name="severity"
                      value={formData.severity}
                      onChange={handleInputChange}
                      className="professional-input"
                      required
                    >
                      <option value="">Select Severity</option>
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>
                </div>

                {/* Location and Date */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                      Location *
                    </label>
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleInputChange}
                      className="professional-input"
                      placeholder="Where did this occur?"
                      required
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                      <Calendar size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
                      Incident Date *
                    </label>
                    <input
                      type="datetime-local"
                      name="incidentDate"
                      value={formData.incidentDate}
                      onChange={handleInputChange}
                      className="professional-input"
                      required
                    />
                  </div>
                </div>

                {/* Reported By and Witnesses */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                      <User size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
                      Reported By *
                    </label>
                    <input
                      type="text"
                      name="reportedBy"
                      value={formData.reportedBy}
                      onChange={handleInputChange}
                      className="professional-input"
                      placeholder="Your name"
                      required
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                      Witnesses
                    </label>
                    <input
                      type="text"
                      name="witnesses"
                      value={formData.witnesses}
                      onChange={handleInputChange}
                      className="professional-input"
                      placeholder="Names of any witnesses (optional)"
                    />
                  </div>
                </div>
              </div>

              {/* Form Actions */}
              <div style={{
                display: 'flex',
                gap: '1rem',
                justifyContent: 'flex-end',
                marginTop: '2rem',
                paddingTop: '1.5rem',
                borderTop: '1px solid #e5e7eb'
              }}>
                <button
                  type="button"
                  onClick={() => setShowReportForm(false)}
                  style={{
                    padding: '0.75rem 1.5rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.5rem',
                    background: 'white',
                    color: '#6b7280',
                    cursor: 'pointer',
                    fontSize: '0.875rem',
                    fontWeight: '600'
                  }}
                  onMouseOver={(e) => {
                    e.target.style.background = '#f9fafb';
                    e.target.style.color = '#374151';
                  }}
                  onMouseOut={(e) => {
                    e.target.style.background = 'white';
                    e.target.style.color = '#6b7280';
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-professional"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                  <Save size={16} />
                  Submit Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Incidents;
