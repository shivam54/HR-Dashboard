import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { Plus, Search, Filter, MoreHorizontal, X, Save, User, Mail, Phone, MapPin, Calendar, Shield } from 'lucide-react';
import { api } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const Employees = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    employeeId: '',
    personalInfo: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      address: {
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: ''
      }
    },
    employmentInfo: {
      department: '',
      position: '',
      hireDate: '',
      status: 'active'
    },
    compensation: {
      baseSalary: '',
      currency: 'USD',
      payFrequency: 'bi-weekly'
    },
    credentials: {
      password: '',
      role: 'employee'
    }
  });

  const { data, isLoading, refetch } = useQuery(
    ['employees', searchTerm, departmentFilter, statusFilter],
    async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (departmentFilter) params.append('department', departmentFilter);
      if (statusFilter) params.append('status', statusFilter);
      
      const response = await api.get(`/employees?${params.toString()}`);
      return response.data;
    }
  );

  const { data: departments } = useQuery('departments', async () => {
    const response = await api.get('/employees/departments');
    return response.data;
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else if (name.includes('address.')) {
      const field = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        personalInfo: {
          ...prev.personalInfo,
          address: {
            ...prev.personalInfo.address,
            [field]: value
          }
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      // Format the data for the API
      const employeeData = {
        ...formData,
        employmentInfo: {
          ...formData.employmentInfo,
          hireDate: new Date(formData.employmentInfo.hireDate)
        },
        compensation: {
          ...formData.compensation,
          baseSalary: parseFloat(formData.compensation.baseSalary)
        }
      };

      // Make actual API call to create employee
      const response = await api.post('/employees', employeeData);
      console.log('Employee created successfully:', response.data);
      alert('Employee added successfully!');
      setShowAddForm(false);
      setFormData({
        employeeId: '',
        personalInfo: {
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          address: {
            street: '',
            city: '',
            state: '',
            zipCode: '',
            country: ''
          }
        },
        employmentInfo: {
          department: '',
          position: '',
          hireDate: '',
          status: 'active'
        },
        compensation: {
          baseSalary: '',
          currency: 'USD',
          payFrequency: 'bi-weekly'
        },
        credentials: {
          password: '',
          role: 'employee'
        }
      });
      refetch(); // Refresh the employees list
    } catch (error) {
      console.error('Error adding employee:', error);
      alert(`Error adding employee: ${error.response?.data?.message || error.message}`);
    }
  };

  if (isLoading) {
    return (
      <div style={{ padding: '3rem 0', display: 'flex', justifyContent: 'center' }}>
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in-up" style={{ padding: '1.5rem 0' }}>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="page-title">
              👥 Employees
            </h1>
            <p className="page-subtitle">
              Manage employee information and records
            </p>
          </div>
          <button 
            className="btn-professional"
            onClick={() => setShowAddForm(true)}
          >
            <Plus size={16} />
            Add Employee
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="professional-card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem',
          alignItems: 'end'
        }}>
          {/* Search */}
          <div>
            <label style={{
              display: 'block',
              fontSize: '0.875rem',
              fontWeight: '500',
              color: '#374151',
              marginBottom: '0.5rem'
            }}>
              Search
            </label>
            <div style={{ position: 'relative' }}>
              <Search style={{
                position: 'absolute',
                left: '0.75rem',
                top: '50%',
                transform: 'translateY(-50%)',
                height: '1.25rem',
                width: '1.25rem',
                color: '#9ca3af'
              }} />
              <input
                type="text"
                placeholder="Search employees..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="professional-input"
                style={{ paddingLeft: '2.5rem' }}
              />
            </div>
          </div>

          {/* Department Filter */}
          <div>
            <label style={{
              display: 'block',
              fontSize: '0.875rem',
              fontWeight: '500',
              color: '#374151',
              marginBottom: '0.5rem'
            }}>
              Department
            </label>
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="professional-input"
            >
              <option value="">All Departments</option>
              {departments?.departments?.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label style={{
              display: 'block',
              fontSize: '0.875rem',
              fontWeight: '500',
              color: '#374151',
              marginBottom: '0.5rem'
            }}>
              Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="professional-input"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="terminated">Terminated</option>
            </select>
          </div>

          {/* Filter Button */}
          <button
            onClick={() => refetch()}
            className="btn-professional"
            style={{ backgroundColor: '#6b7280' }}
            onMouseOver={(e) => e.target.style.backgroundColor = '#4b5563'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#6b7280'}
          >
            <Filter size={16} />
            Apply Filters
          </button>
        </div>
      </div>

      {/* Employee Table */}
      <div className="professional-card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="professional-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Department</th>
                <th>Position</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data?.employees?.map((employee) => (
                <tr key={employee._id}>
                  <td>
                    <div>
                      <div style={{ fontWeight: '600', color: '#111827' }}>
                        {employee.personalInfo.firstName} {employee.personalInfo.lastName}
                      </div>
                      <div style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                        {employee.personalInfo.email}
                      </div>
                    </div>
                  </td>
                  <td>{employee.employmentInfo.department}</td>
                  <td>{employee.employmentInfo.position}</td>
                  <td>
                    <span className={`status-badge status-${employee.employmentInfo.status}`}>
                      {employee.employmentInfo.status}
                    </span>
                  </td>
                  <td>
                    <button 
                      className="btn-professional"
                      style={{ 
                        padding: '0.5rem', 
                        backgroundColor: 'transparent',
                        color: '#6b7280',
                        border: '1px solid #e5e7eb'
                      }}
                      onMouseOver={(e) => {
                        e.target.style.backgroundColor = '#f3f4f6';
                        e.target.style.color = '#374151';
                      }}
                      onMouseOut={(e) => {
                        e.target.style.backgroundColor = 'transparent';
                        e.target.style.color = '#6b7280';
                      }}>
                      <MoreHorizontal size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {data?.pagination && (
          <div style={{
            display: 'flex',
            justifyContent: 'between',
            alignItems: 'center',
            padding: '1rem',
            borderTop: '1px solid #e5e7eb',
            backgroundColor: '#f9fafb'
          }}>
            <div style={{
              fontSize: '0.875rem',
              color: '#6b7280'
            }}>
              Showing {((data.pagination.current - 1) * 10) + 1} to {Math.min(data.pagination.current * 10, data.pagination.total)} of {data.pagination.total} results
            </div>
            <div style={{
              display: 'flex',
              gap: '0.5rem'
            }}>
              <button
                disabled={data.pagination.current === 1}
                style={{
                  padding: '0.5rem 1rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.375rem',
                  fontSize: '0.875rem',
                  backgroundColor: data.pagination.current === 1 ? '#f3f4f6' : 'white',
                  color: data.pagination.current === 1 ? '#9ca3af' : '#374151',
                  cursor: data.pagination.current === 1 ? 'not-allowed' : 'pointer'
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
                  fontSize: '0.875rem',
                  backgroundColor: data.pagination.current === data.pagination.pages ? '#f3f4f6' : 'white',
                  color: data.pagination.current === data.pagination.pages ? '#9ca3af' : '#374151',
                  cursor: data.pagination.current === data.pagination.pages ? 'not-allowed' : 'pointer'
                }}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add Employee Modal */}
      {showAddForm && (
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
            maxWidth: '800px',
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
                  <User size={20} color="white" />
                </div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#111827', margin: 0 }}>
                  Add New Employee
                </h2>
              </div>
              <button
                onClick={() => setShowAddForm(false)}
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
              <div style={{ display: 'grid', gap: '2rem' }}>
                {/* Personal Information Section */}
                <div>
                  <h3 style={{
                    fontSize: '1.1rem',
                    fontWeight: '600',
                    color: '#111827',
                    marginBottom: '1rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    <User size={18} />
                    Personal Information
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                        First Name *
                      </label>
                      <input
                        type="text"
                        name="personalInfo.firstName"
                        value={formData.personalInfo.firstName}
                        onChange={handleInputChange}
                        className="professional-input"
                        placeholder="Enter first name"
                        required
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                        Last Name *
                      </label>
                      <input
                        type="text"
                        name="personalInfo.lastName"
                        value={formData.personalInfo.lastName}
                        onChange={handleInputChange}
                        className="professional-input"
                        placeholder="Enter last name"
                        required
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                        <Mail size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
                        Email *
                      </label>
                      <input
                        type="email"
                        name="personalInfo.email"
                        value={formData.personalInfo.email}
                        onChange={handleInputChange}
                        className="professional-input"
                        placeholder="Enter email address"
                        required
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                        <Phone size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
                        Phone
                      </label>
                      <input
                        type="tel"
                        name="personalInfo.phone"
                        value={formData.personalInfo.phone}
                        onChange={handleInputChange}
                        className="professional-input"
                        placeholder="Enter phone number"
                      />
                    </div>
                  </div>
                </div>

                {/* Address Section */}
                <div>
                  <h3 style={{
                    fontSize: '1.1rem',
                    fontWeight: '600',
                    color: '#111827',
                    marginBottom: '1rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    <MapPin size={18} />
                    Address
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                        Street Address
                      </label>
                      <input
                        type="text"
                        name="address.street"
                        value={formData.personalInfo.address.street}
                        onChange={handleInputChange}
                        className="professional-input"
                        placeholder="Enter street address"
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                        City
                      </label>
                      <input
                        type="text"
                        name="address.city"
                        value={formData.personalInfo.address.city}
                        onChange={handleInputChange}
                        className="professional-input"
                        placeholder="Enter city"
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                        State
                      </label>
                      <input
                        type="text"
                        name="address.state"
                        value={formData.personalInfo.address.state}
                        onChange={handleInputChange}
                        className="professional-input"
                        placeholder="Enter state"
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                        ZIP Code
                      </label>
                      <input
                        type="text"
                        name="address.zipCode"
                        value={formData.personalInfo.address.zipCode}
                        onChange={handleInputChange}
                        className="professional-input"
                        placeholder="Enter ZIP code"
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                        Country
                      </label>
                      <input
                        type="text"
                        name="address.country"
                        value={formData.personalInfo.address.country}
                        onChange={handleInputChange}
                        className="professional-input"
                        placeholder="Enter country"
                      />
                    </div>
                  </div>
                </div>

                {/* Employment Information Section */}
                <div>
                  <h3 style={{
                    fontSize: '1.1rem',
                    fontWeight: '600',
                    color: '#111827',
                    marginBottom: '1rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    <Shield size={18} />
                    Employment Information
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                        Employee ID *
                      </label>
                      <input
                        type="text"
                        name="employeeId"
                        value={formData.employeeId}
                        onChange={handleInputChange}
                        className="professional-input"
                        placeholder="Enter employee ID"
                        required
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                        Department *
                      </label>
                      <select
                        name="employmentInfo.department"
                        value={formData.employmentInfo.department}
                        onChange={handleInputChange}
                        className="professional-input"
                        required
                      >
                        <option value="">Select Department</option>
                        {departments?.departments?.map((dept) => (
                          <option key={dept} value={dept}>
                            {dept}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                        Position *
                      </label>
                      <input
                        type="text"
                        name="employmentInfo.position"
                        value={formData.employmentInfo.position}
                        onChange={handleInputChange}
                        className="professional-input"
                        placeholder="Enter position"
                        required
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                        <Calendar size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
                        Hire Date *
                      </label>
                      <input
                        type="date"
                        name="employmentInfo.hireDate"
                        value={formData.employmentInfo.hireDate}
                        onChange={handleInputChange}
                        className="professional-input"
                        required
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                        Status
                      </label>
                      <select
                        name="employmentInfo.status"
                        value={formData.employmentInfo.status}
                        onChange={handleInputChange}
                        className="professional-input"
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="terminated">Terminated</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Compensation Section */}
                <div>
                  <h3 style={{
                    fontSize: '1.1rem',
                    fontWeight: '600',
                    color: '#111827',
                    marginBottom: '1rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    💰 Compensation
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                        Base Salary *
                      </label>
                      <input
                        type="number"
                        name="compensation.baseSalary"
                        value={formData.compensation.baseSalary}
                        onChange={handleInputChange}
                        className="professional-input"
                        placeholder="Enter base salary"
                        required
                        min="0"
                        step="0.01"
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                        Currency
                      </label>
                      <select
                        name="compensation.currency"
                        value={formData.compensation.currency}
                        onChange={handleInputChange}
                        className="professional-input"
                      >
                        <option value="USD">USD</option>
                        <option value="EUR">EUR</option>
                        <option value="GBP">GBP</option>
                        <option value="CAD">CAD</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                        Pay Frequency
                      </label>
                      <select
                        name="compensation.payFrequency"
                        value={formData.compensation.payFrequency}
                        onChange={handleInputChange}
                        className="professional-input"
                      >
                        <option value="weekly">Weekly</option>
                        <option value="bi-weekly">Bi-weekly</option>
                        <option value="monthly">Monthly</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Account Information Section */}
                <div>
                  <h3 style={{
                    fontSize: '1.1rem',
                    fontWeight: '600',
                    color: '#111827',
                    marginBottom: '1rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    🔐 Account Information
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                        Password *
                      </label>
                      <input
                        type="password"
                        name="credentials.password"
                        value={formData.credentials.password}
                        onChange={handleInputChange}
                        className="professional-input"
                        placeholder="Enter temporary password"
                        required
                        minLength="6"
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                        Role
                      </label>
                      <select
                        name="credentials.role"
                        value={formData.credentials.role}
                        onChange={handleInputChange}
                        className="professional-input"
                      >
                        <option value="employee">Employee</option>
                        <option value="manager">Manager</option>
                        <option value="hr">HR</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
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
                  onClick={() => setShowAddForm(false)}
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
                  Add Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Employees;