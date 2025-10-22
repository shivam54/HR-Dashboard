import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  DollarSign, 
  AlertTriangle, 
  User, 
  Menu, 
  X,
  LogOut,
  Settings
} from 'lucide-react';

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Employees', href: '/employees', icon: Users },
    { name: 'Payroll', href: '/payroll', icon: DollarSign },
    { name: 'Incidents', href: '/incidents', icon: AlertTriangle },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb', display: 'flex' }}>
      {/* Mobile sidebar */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 50,
        display: sidebarOpen ? 'block' : 'none'
      }}>
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(75, 85, 99, 0.75)'
          }}
          onClick={() => setSidebarOpen(false)}
        />
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          bottom: 0,
          width: '16rem',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: 'white'
        }}>
          <div style={{
            display: 'flex',
            height: '4rem',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 1rem'
          }}>
            <h1 style={{
              fontSize: '1.25rem',
              fontWeight: '700',
              color: '#111827'
            }}>
              HR System
            </h1>
            <button
              onClick={() => setSidebarOpen(false)}
              style={{
                color: '#6b7280',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '0.25rem'
              }}
              onMouseOver={(e) => e.target.style.color = '#374151'}
              onMouseOut={(e) => e.target.style.color = '#6b7280'}
            >
              <X style={{ height: '1.5rem', width: '1.5rem' }} />
            </button>
          </div>
          <nav style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '0.25rem',
            padding: '0.5rem 0.5rem 1rem 0.5rem'
          }}>
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0.5rem',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    borderRadius: '0.375rem',
                    textDecoration: 'none',
                    backgroundColor: active ? '#dbeafe' : 'transparent',
                    color: active ? '#1e40af' : '#4b5563',
                    transition: 'all 0.2s'
                  }}
                  onMouseOver={(e) => {
                    if (!active) {
                      e.target.style.backgroundColor = '#f9fafb';
                      e.target.style.color = '#111827';
                    }
                  }}
                  onMouseOut={(e) => {
                    if (!active) {
                      e.target.style.backgroundColor = 'transparent';
                      e.target.style.color = '#4b5563';
                    }
                  }}
                  onClick={() => setSidebarOpen(false)}
                >
                  <Icon style={{ 
                    marginRight: '0.75rem', 
                    height: '1.25rem', 
                    width: '1.25rem',
                    flexShrink: 0
                  }} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div style={{
        display: 'none',
        position: 'fixed',
        top: 0,
        bottom: 0,
        left: 0,
        width: '16rem',
        flexDirection: 'column',
        backgroundColor: 'white',
        borderRight: '1px solid #e5e7eb'
      }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          backgroundColor: 'white',
          borderRight: '1px solid #e5e7eb'
        }}>
          <div style={{
            display: 'flex',
            height: '4rem',
            alignItems: 'center',
            padding: '0 1rem'
          }}>
            <h1 style={{
              fontSize: '1.25rem',
              fontWeight: '700',
              color: '#111827'
            }}>
              HR System
            </h1>
          </div>
          <nav style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '0.25rem',
            padding: '0.5rem 0.5rem 1rem 0.5rem'
          }}>
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0.5rem',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    borderRadius: '0.375rem',
                    textDecoration: 'none',
                    backgroundColor: active ? '#dbeafe' : 'transparent',
                    color: active ? '#1e40af' : '#4b5563',
                    transition: 'all 0.2s'
                  }}
                  onMouseOver={(e) => {
                    if (!active) {
                      e.target.style.backgroundColor = '#f9fafb';
                      e.target.style.color = '#111827';
                    }
                  }}
                  onMouseOut={(e) => {
                    if (!active) {
                      e.target.style.backgroundColor = 'transparent';
                      e.target.style.color = '#4b5563';
                    }
                  }}
                >
                  <Icon style={{ 
                    marginRight: '0.75rem', 
                    height: '1.25rem', 
                    width: '1.25rem',
                    flexShrink: 0
                  }} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main content */}
      <div style={{ 
        flex: 1,
        marginLeft: '0',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Top bar */}
        <div style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          display: 'flex',
          height: '4rem',
          flexShrink: 0,
          alignItems: 'center',
          gap: '1rem',
          borderBottom: '1px solid #e5e7eb',
          backgroundColor: 'white',
          padding: '0 1rem',
          boxShadow: '0 1px 2px 0 rgb(0 0 0 / 0.05)'
        }}>
          <button
            type="button"
            style={{
              margin: '-0.625rem',
              padding: '0.625rem',
              color: '#374151',
              background: 'none',
              border: 'none',
              cursor: 'pointer'
            }}
            onClick={() => setSidebarOpen(true)}
          >
            <Menu style={{ height: '1.5rem', width: '1.5rem' }} />
          </button>

          <div style={{
            display: 'flex',
            flex: 1,
            gap: '1rem',
            alignSelf: 'stretch'
          }}>
            <div style={{ flex: 1 }} />
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1rem'
            }}>
              {/* Profile dropdown */}
              <div style={{ position: 'relative' }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}>
                  <div style={{
                    height: '2rem',
                    width: '2rem',
                    borderRadius: '50%',
                    backgroundColor: '#2563eb',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <span style={{
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      color: 'white'
                    }}>
                      {user?.personalInfo?.firstName?.charAt(0)}
                      {user?.personalInfo?.lastName?.charAt(0)}
                    </span>
                  </div>
                  <div style={{ display: 'none' }}>
                    <p style={{
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      color: '#111827'
                    }}>
                      {user?.personalInfo?.firstName} {user?.personalInfo?.lastName}
                    </p>
                    <p style={{
                      fontSize: '0.75rem',
                      color: '#6b7280'
                    }}>
                      {user?.credentials?.role}
                    </p>
                  </div>
                </div>
              </div>

              {/* Profile menu */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <Link
                  to="/profile"
                  style={{
                    padding: '0.5rem',
                    color: '#9ca3af',
                    textDecoration: 'none'
                  }}
                  onMouseOver={(e) => e.target.style.color = '#6b7280'}
                  onMouseOut={(e) => e.target.style.color = '#9ca3af'}
                >
                  <Settings style={{ height: '1.25rem', width: '1.25rem' }} />
                </Link>
                <button
                  onClick={logout}
                  style={{
                    padding: '0.5rem',
                    color: '#9ca3af',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                  onMouseOver={(e) => e.target.style.color = '#6b7280'}
                  onMouseOut={(e) => e.target.style.color = '#9ca3af'}
                >
                  <LogOut style={{ height: '1.25rem', width: '1.25rem' }} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main style={{ padding: '1.5rem 0' }}>
          <div style={{
            margin: '0 auto',
            maxWidth: '80rem',
            padding: '0 1rem'
          }}>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;