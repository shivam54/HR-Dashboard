import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { User, Mail, Phone, MapPin, Calendar, Shield, Settings, Edit3, Save, X, Lock, Eye, EyeOff } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    phone: user?.personalInfo?.phone || '',
    address: {
      street: user?.personalInfo?.address?.street || '',
      city: user?.personalInfo?.address?.city || '',
      state: user?.personalInfo?.address?.state || '',
      zipCode: user?.personalInfo?.address?.zipCode || '',
      country: user?.personalInfo?.address?.country || ''
    },
    emergencyContact: {
      name: user?.personalInfo?.emergencyContact?.name || '',
      relationship: user?.personalInfo?.emergencyContact?.relationship || '',
      phone: user?.personalInfo?.emergencyContact?.phone || '',
      email: user?.personalInfo?.emergencyContact?.email || ''
    }
  });

  const { data: profile, isLoading } = useQuery('profile', async () => {
    const response = await api.get('/auth/me');
    return response.data.employee;
  });

  const updateProfileMutation = useMutation(
    async (data) => {
      const response = await api.put('/auth/me', data);
      return response.data;
    },
    {
      onSuccess: (data) => {
        updateUser(data.employee);
        queryClient.invalidateQueries('profile');
        toast.success('Profile updated successfully!');
        setIsEditing(false);
      },
      onError: (error) => {
        toast.error('Failed to update profile');
      }
    }
  );

  const changePasswordMutation = useMutation(
    async (data) => {
      const response = await api.post('/auth/change-password', data);
      return response.data;
    },
    {
      onSuccess: () => {
        toast.success('Password changed successfully!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to change password');
      }
    }
  );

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
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateProfileMutation.mutate(formData);
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = {
      currentPassword: formData.get('currentPassword'),
      newPassword: formData.get('newPassword')
    };
    changePasswordMutation.mutate(data);
    e.target.reset();
  };

  if (isLoading) {
    return <LoadingSpinner size="lg" className="py-12" />;
  }

  const employee = profile || user;

  return (
    <div className="animate-fade-in-up" style={{ padding: '1.5rem 0' }}>
      {/* Professional Header */}
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="page-title">
              👤 Profile
            </h1>
            <p className="page-subtitle">
              Manage your personal information and account settings
            </p>
          </div>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="btn-professional"
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            {isEditing ? <X size={16} /> : <Edit3 size={16} />}
            {isEditing ? 'Cancel' : 'Edit Profile'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>
        {/* Professional Profile Card */}
        <div className="professional-card" style={{ padding: '2rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{
              width: '6rem',
              height: '6rem',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.5rem',
              boxShadow: '0 8px 16px rgba(59, 130, 246, 0.3)',
              position: 'relative'
            }}>
              <span style={{ fontSize: '2rem', fontWeight: '800', color: 'white' }}>
                {employee?.personalInfo?.firstName?.charAt(0)}
                {employee?.personalInfo?.lastName?.charAt(0)}
              </span>
              <div style={{
                position: 'absolute',
                bottom: '0.5rem',
                right: '0.5rem',
                width: '1.5rem',
                height: '1.5rem',
                borderRadius: '50%',
                background: '#10b981',
                border: '3px solid white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <div style={{ width: '0.5rem', height: '0.5rem', borderRadius: '50%', background: 'white' }} />
              </div>
            </div>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111827', margin: '0 0 0.5rem' }}>
              {employee?.personalInfo?.firstName} {employee?.personalInfo?.lastName}
            </h3>
            <p style={{ color: '#6b7280', fontSize: '0.875rem', margin: '0 0 0.25rem' }}>
              {employee?.personalInfo?.email}
            </p>
            <p style={{ color: '#6b7280', fontSize: '0.875rem', margin: 0 }}>
              {employee?.employeeId}
            </p>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              padding: '1rem',
              background: 'linear-gradient(135deg, #f0f9ff, #e0f2fe)',
              borderRadius: '0.75rem',
              border: '1px solid #bae6fd'
            }}>
              <div style={{
                padding: '0.75rem',
                borderRadius: '0.5rem',
                background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: '1rem'
              }}>
                <Shield size={20} color="white" />
              </div>
              <div>
                <p style={{ fontSize: '0.875rem', fontWeight: '600', color: '#1e40af', margin: 0 }}>
                  Role
                </p>
                <p style={{ fontSize: '1rem', fontWeight: '700', color: '#111827', margin: 0 }}>
                  {employee?.credentials?.role}
                </p>
              </div>
            </div>
            
            <div style={{
              display: 'flex',
              alignItems: 'center',
              padding: '1rem',
              background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)',
              borderRadius: '0.75rem',
              border: '1px solid #bbf7d0'
            }}>
              <div style={{
                padding: '0.75rem',
                borderRadius: '0.5rem',
                background: 'linear-gradient(135deg, #10b981, #059669)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: '1rem'
              }}>
                <Calendar size={20} color="white" />
              </div>
              <div>
                <p style={{ fontSize: '0.875rem', fontWeight: '600', color: '#166534', margin: 0 }}>
                  Hired Date
                </p>
                <p style={{ fontSize: '1rem', fontWeight: '700', color: '#111827', margin: 0 }}>
                  {new Date(employee?.employmentInfo?.hireDate).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Professional Information Card */}
        <div className="professional-card" style={{ overflow: 'hidden' }}>
          <div style={{
            background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
            padding: '1.5rem',
            color: 'white'
          }}>
            <h3 style={{
              fontSize: '1.25rem',
              fontWeight: '700',
              margin: 0,
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <User size={20} />
              Personal Information
            </h3>
          </div>
          <div style={{ padding: '1.5rem' }}>
            {isEditing ? (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="professional-input"
                      placeholder="Enter phone number"
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                      Street Address
                    </label>
                    <input
                      type="text"
                      name="address.street"
                      value={formData.address.street}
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
                      value={formData.address.city}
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
                      value={formData.address.state}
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
                      value={formData.address.zipCode}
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
                      value={formData.address.country}
                      onChange={handleInputChange}
                      className="professional-input"
                      placeholder="Enter country"
                    />
                  </div>
                </div>

                <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '1.5rem' }}>
                  <h4 style={{ fontSize: '1rem', fontWeight: '600', color: '#111827', marginBottom: '1rem' }}>
                    Emergency Contact
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                        Name
                      </label>
                      <input
                        type="text"
                        name="emergencyContact.name"
                        value={formData.emergencyContact.name}
                        onChange={handleInputChange}
                        className="professional-input"
                        placeholder="Enter contact name"
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                        Relationship
                      </label>
                      <input
                        type="text"
                        name="emergencyContact.relationship"
                        value={formData.emergencyContact.relationship}
                        onChange={handleInputChange}
                        className="professional-input"
                        placeholder="Enter relationship"
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                        Phone
                      </label>
                      <input
                        type="tel"
                        name="emergencyContact.phone"
                        value={formData.emergencyContact.phone}
                        onChange={handleInputChange}
                        className="professional-input"
                        placeholder="Enter phone number"
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                        Email
                      </label>
                      <input
                        type="email"
                        name="emergencyContact.email"
                        value={formData.emergencyContact.email}
                        onChange={handleInputChange}
                        className="professional-input"
                        placeholder="Enter email address"
                      />
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    style={{
                      padding: '0.75rem 1.5rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.5rem',
                      background: 'white',
                      color: '#6b7280',
                      cursor: 'pointer',
                      fontSize: '0.875rem',
                      fontWeight: '600',
                      transition: 'all 0.2s'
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
                    disabled={updateProfileMutation.isLoading}
                    className="btn-professional"
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                  >
                    <Save size={16} />
                    {updateProfileMutation.isLoading ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '1rem',
                    background: '#f8fafc',
                    borderRadius: '0.75rem',
                    border: '1px solid #e2e8f0'
                  }}>
                    <Phone size={20} color="#6b7280" style={{ marginRight: '1rem' }} />
                    <div>
                      <p style={{ fontSize: '0.875rem', fontWeight: '600', color: '#374151', margin: 0 }}>
                        Phone
                      </p>
                      <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: 0 }}>
                        {employee?.personalInfo?.phone || 'Not provided'}
                      </p>
                    </div>
                  </div>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '1rem',
                    background: '#f8fafc',
                    borderRadius: '0.75rem',
                    border: '1px solid #e2e8f0'
                  }}>
                    <Mail size={20} color="#6b7280" style={{ marginRight: '1rem' }} />
                    <div>
                      <p style={{ fontSize: '0.875rem', fontWeight: '600', color: '#374151', margin: 0 }}>
                        Email
                      </p>
                      <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: 0 }}>
                        {employee?.personalInfo?.email}
                      </p>
                    </div>
                  </div>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '1rem',
                    background: '#f8fafc',
                    borderRadius: '0.75rem',
                    border: '1px solid #e2e8f0'
                  }}>
                    <MapPin size={20} color="#6b7280" style={{ marginRight: '1rem' }} />
                    <div>
                      <p style={{ fontSize: '0.875rem', fontWeight: '600', color: '#374151', margin: 0 }}>
                        Address
                      </p>
                      <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: 0 }}>
                        {employee?.personalInfo?.address?.street && 
                         employee?.personalInfo?.address?.city ? 
                         `${employee.personalInfo.address.street}, ${employee.personalInfo.address.city}` : 
                         'Address not provided'}
                      </p>
                    </div>
                  </div>
                </div>

                {employee?.personalInfo?.emergencyContact?.name && (
                  <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '1.5rem' }}>
                    <h4 style={{ fontSize: '1rem', fontWeight: '600', color: '#111827', marginBottom: '1rem' }}>
                      Emergency Contact
                    </h4>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                      <div>
                        <p style={{ fontSize: '0.875rem', fontWeight: '600', color: '#374151', margin: '0 0 0.25rem' }}>
                          Name
                        </p>
                        <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: 0 }}>
                          {employee.personalInfo.emergencyContact.name}
                        </p>
                      </div>
                      <div>
                        <p style={{ fontSize: '0.875rem', fontWeight: '600', color: '#374151', margin: '0 0 0.25rem' }}>
                          Relationship
                        </p>
                        <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: 0 }}>
                          {employee.personalInfo.emergencyContact.relationship}
                        </p>
                      </div>
                      <div>
                        <p style={{ fontSize: '0.875rem', fontWeight: '600', color: '#374151', margin: '0 0 0.25rem' }}>
                          Phone
                        </p>
                        <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: 0 }}>
                          {employee.personalInfo.emergencyContact.phone}
                        </p>
                      </div>
                      <div>
                        <p style={{ fontSize: '0.875rem', fontWeight: '600', color: '#374151', margin: '0 0 0.25rem' }}>
                          Email
                        </p>
                        <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: 0 }}>
                          {employee.personalInfo.emergencyContact.email}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Professional Password Change Card */}
        <div className="professional-card" style={{ overflow: 'hidden' }}>
          <div style={{
            background: 'linear-gradient(135deg, #ef4444, #dc2626)',
            padding: '1.5rem',
            color: 'white'
          }}>
            <h3 style={{
              fontSize: '1.25rem',
              fontWeight: '700',
              margin: 0,
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <Lock size={20} />
              Change Password
            </h3>
          </div>
          <div style={{ padding: '1.5rem' }}>
            <form onSubmit={handlePasswordChange} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                  Current Password
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="currentPassword"
                    required
                    className="professional-input"
                    style={{ paddingRight: '3rem' }}
                    placeholder="Enter current password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute',
                      right: '0.75rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#6b7280'
                    }}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                  New Password
                </label>
                <input
                  type="password"
                  name="newPassword"
                  required
                  minLength={6}
                  className="professional-input"
                  placeholder="Enter new password"
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <button
                  type="submit"
                  disabled={changePasswordMutation.isLoading}
                  className="btn-professional"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                  <Lock size={16} />
                  {changePasswordMutation.isLoading ? 'Changing...' : 'Change Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
