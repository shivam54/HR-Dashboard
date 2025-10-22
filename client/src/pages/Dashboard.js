import React from 'react';
import { useQuery } from 'react-query';
import { Users, DollarSign, AlertTriangle, TrendingUp, RefreshCw } from 'lucide-react';
import { api } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const Dashboard = () => {
  const { data: dashboardData, isLoading, refetch } = useQuery('dashboard-stats', async () => {
    const response = await api.get('/dashboard/stats');
    return response.data.data;
  });

  if (isLoading) {
    return (
      <div style={{ padding: '3rem 0', display: 'flex', justifyContent: 'center' }}>
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Helper function to format percentage change
  const formatChange = (change) => {
    if (change === 0) return '0%';
    const sign = change > 0 ? '+' : '';
    return `${sign}${change}%`;
  };

  // Helper function to determine change type
  const getChangeType = (change, metric) => {
    if (change === 0) return 'neutral';
    if (metric === 'openIncidents') {
      return change < 0 ? 'positive' : 'negative'; // Fewer open incidents is good
    }
    return change > 0 ? 'positive' : 'negative';
  };

  const cards = [
    {
      name: 'Total Employees',
      value: dashboardData?.current?.totalEmployees || 0,
      icon: Users,
      color: '#3b82f6',
      change: formatChange(dashboardData?.changes?.totalEmployees || 0),
      changeType: getChangeType(dashboardData?.changes?.totalEmployees || 0, 'totalEmployees')
    },
    {
      name: 'Payroll Records',
      value: dashboardData?.current?.payrollRecords || 0,
      icon: DollarSign,
      color: '#10b981',
      change: formatChange(dashboardData?.changes?.payrollRecords || 0),
      changeType: getChangeType(dashboardData?.changes?.payrollRecords || 0, 'payrollRecords')
    },
    {
      name: 'Open Incidents',
      value: dashboardData?.current?.openIncidents || 0,
      icon: AlertTriangle,
      color: '#ef4444',
      change: formatChange(dashboardData?.changes?.openIncidents || 0),
      changeType: getChangeType(dashboardData?.changes?.openIncidents || 0, 'openIncidents')
    },
    {
      name: 'Resolved Incidents',
      value: dashboardData?.current?.resolvedIncidents || 0,
      icon: TrendingUp,
      color: '#8b5cf6',
      change: formatChange(dashboardData?.changes?.resolvedIncidents || 0),
      changeType: getChangeType(dashboardData?.changes?.resolvedIncidents || 0, 'resolvedIncidents')
    }
  ];

  return (
    <div style={{ 
      padding: '1.5rem 0',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      minHeight: '100vh',
      margin: '-1.5rem -1rem',
      padding: '2rem 1rem'
    }}>
      <style>
        {`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}
      </style>
      <div style={{ marginBottom: '2rem' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1rem'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem'
          }}>
            <div style={{
              padding: '1rem',
              borderRadius: '1rem',
              background: 'linear-gradient(135deg, #ffffff, #f8fafc)',
              boxShadow: '0 8px 16px rgba(0,0,0,0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <div style={{
                fontSize: '2rem',
                background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                fontWeight: '800'
              }}>
                🏢
              </div>
            </div>
            <div>
              <h1 style={{
                fontSize: '2.5rem',
                fontWeight: '800',
                color: 'white',
                margin: 0,
                textShadow: '0 2px 4px rgba(0,0,0,0.3)',
                letterSpacing: '-0.025em'
              }}>
                HR Dashboard
              </h1>
              <p style={{
                fontSize: '1.1rem',
                color: 'rgba(255,255,255,0.9)',
                fontWeight: '500',
                margin: 0,
                marginTop: '0.5rem'
              }}>
                Welcome to the Human Resource Management System
              </p>
            </div>
          </div>
          
          {/* Refresh Button */}
          <button
            onClick={() => refetch()}
            disabled={isLoading}
            style={{
              padding: '0.75rem',
              borderRadius: '0.75rem',
              background: 'rgba(255,255,255,0.1)',
              border: '1px solid rgba(255,255,255,0.2)',
              color: 'white',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.9rem',
              fontWeight: '600',
              transition: 'all 0.2s',
              backdropFilter: 'blur(10px)'
            }}
            onMouseOver={(e) => {
              if (!isLoading) {
                e.target.style.background = 'rgba(255,255,255,0.2)';
                e.target.style.transform = 'scale(1.05)';
              }
            }}
            onMouseOut={(e) => {
              e.target.style.background = 'rgba(255,255,255,0.1)';
              e.target.style.transform = 'scale(1)';
            }}
          >
            <RefreshCw size={16} style={{ 
              animation: isLoading ? 'spin 1s linear infinite' : 'none' 
            }} />
            {isLoading ? 'Refreshing...' : 'Refresh Data'}
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        {cards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div key={card.name} style={{
              background: 'linear-gradient(145deg, #ffffff, #f8fafc)',
              borderRadius: '1rem',
              boxShadow: '0 10px 25px rgba(0,0,0,0.1), 0 4px 6px rgba(0,0,0,0.05)',
              padding: '1.5rem',
              border: '1px solid rgba(255,255,255,0.2)',
              backdropFilter: 'blur(10px)',
              transform: 'translateY(0)',
              transition: 'all 0.3s ease',
              cursor: 'pointer',
              position: 'relative',
              overflow: 'hidden'
            }}
            onMouseOver={(e) => {
              e.target.style.transform = 'translateY(-8px) scale(1.02)';
              e.target.style.boxShadow = '0 20px 40px rgba(0,0,0,0.15), 0 8px 16px rgba(0,0,0,0.1)';
            }}
            onMouseOut={(e) => {
              e.target.style.transform = 'translateY(0) scale(1)';
              e.target.style.boxShadow = '0 10px 25px rgba(0,0,0,0.1), 0 4px 6px rgba(0,0,0,0.05)';
            }}>
              {/* Animated background gradient */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '4px',
                background: `linear-gradient(90deg, ${card.color}, ${card.color}88)`,
                borderRadius: '1rem 1rem 0 0'
              }} />
              
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{ flexShrink: 0 }}>
                  <div style={{
                    padding: '1rem',
                    borderRadius: '1rem',
                    background: `linear-gradient(135deg, ${card.color}, ${card.color}cc)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '4rem',
                    height: '4rem',
                    boxShadow: `0 8px 16px ${card.color}40`,
                    animation: 'pulse 2s infinite'
                  }}>
                    <Icon style={{ height: '2rem', width: '2rem', color: 'white' }} />
                  </div>
                </div>
                <div style={{ marginLeft: '1.5rem', flex: 1 }}>
                  <div style={{
                    fontSize: '0.9rem',
                    fontWeight: '600',
                    color: '#4b5563',
                    marginBottom: '0.5rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em'
                  }}>
                    {card.name}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                    <div style={{
                      fontSize: '2rem',
                      fontWeight: '800',
                      color: '#1f2937',
                      textShadow: '0 1px 2px rgba(0,0,0,0.1)'
                    }}>
                      {card.value}
                    </div>
                    <div style={{
                      fontSize: '0.9rem',
                      fontWeight: '700',
                      color: card.changeType === 'positive' ? '#10b981' : 
                             card.changeType === 'negative' ? '#ef4444' : '#6b7280',
                      backgroundColor: card.changeType === 'positive' ? '#d1fae5' : 
                                     card.changeType === 'negative' ? '#fee2e2' : '#f3f4f6',
                      padding: '0.25rem 0.5rem',
                      borderRadius: '0.5rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.25rem'
                    }}>
                      {card.changeType === 'positive' ? '↗️' : 
                       card.changeType === 'negative' ? '↘️' : '➡️'} {card.change}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
        gap: '2rem'
      }}>
        {/* Recent Incidents */}
        <div style={{
          background: 'linear-gradient(145deg, #ffffff, #f8fafc)',
          borderRadius: '1.5rem',
          boxShadow: '0 20px 40px rgba(0,0,0,0.1), 0 8px 16px rgba(0,0,0,0.05)',
          border: '1px solid rgba(255,255,255,0.2)',
          backdropFilter: 'blur(10px)',
          overflow: 'hidden',
          position: 'relative'
        }}>
          <div style={{
            background: 'linear-gradient(135deg, #ef4444, #dc2626)',
            padding: '1rem 1.5rem',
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
              ⚠️ Recent Incidents
            </h3>
          </div>
          <div style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {dashboardData?.current?.openIncidents > 0 ? (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '1rem',
                  backgroundColor: '#fef2f2',
                  borderRadius: '0.75rem',
                  border: '1px solid #fecaca',
                  transition: 'all 0.2s'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <div style={{
                      width: '0.75rem',
                      height: '0.75rem',
                      backgroundColor: '#ef4444',
                      borderRadius: '50%',
                      marginRight: '1rem',
                      boxShadow: '0 0 8px #ef444440'
                    }} />
                    <span style={{
                      fontSize: '0.9rem',
                      color: '#7f1d1d',
                      fontWeight: '600'
                    }}>
                      Open Incidents
                    </span>
                  </div>
                  <span style={{
                    fontSize: '1rem',
                    fontWeight: '700',
                    color: '#dc2626',
                    backgroundColor: 'white',
                    padding: '0.25rem 0.75rem',
                    borderRadius: '1rem',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                  }}>
                    {dashboardData?.current?.openIncidents}
                  </span>
                </div>
              ) : (
                <div style={{
                  textAlign: 'center',
                  padding: '2rem',
                  color: '#6b7280',
                  fontSize: '0.9rem'
                }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>✅</div>
                  <div>No open incidents</div>
                  <div style={{ fontSize: '0.8rem', marginTop: '0.25rem' }}>
                    Great job maintaining workplace safety!
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div style={{
          background: 'linear-gradient(145deg, #ffffff, #f8fafc)',
          borderRadius: '1.5rem',
          boxShadow: '0 20px 40px rgba(0,0,0,0.1), 0 8px 16px rgba(0,0,0,0.05)',
          border: '1px solid rgba(255,255,255,0.2)',
          backdropFilter: 'blur(10px)',
          overflow: 'hidden',
          position: 'relative'
        }}>
          <div style={{
            background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
            padding: '1rem 1.5rem',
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
              ⚡ Quick Actions
            </h3>
          </div>
          <div style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <button 
                onClick={() => window.location.href = '/employees'}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '0.5rem 1rem',
                  fontSize: '0.875rem',
                  color: '#374151',
                  backgroundColor: 'transparent',
                  border: 'none',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseOver={(e) => {
                  e.target.style.backgroundColor = '#f0f9ff';
                  e.target.style.color = '#1e40af';
                  e.target.style.transform = 'translateX(4px)';
                }}
                onMouseOut={(e) => {
                  e.target.style.backgroundColor = 'transparent';
                  e.target.style.color = '#374151';
                  e.target.style.transform = 'translateX(0)';
                }}>
                👥 Add New Employee
              </button>
              <button 
                onClick={() => window.location.href = '/payroll'}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '0.5rem 1rem',
                  fontSize: '0.875rem',
                  color: '#374151',
                  backgroundColor: 'transparent',
                  border: 'none',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseOver={(e) => {
                  e.target.style.backgroundColor = '#f0fdf4';
                  e.target.style.color = '#166534';
                  e.target.style.transform = 'translateX(4px)';
                }}
                onMouseOut={(e) => {
                  e.target.style.backgroundColor = 'transparent';
                  e.target.style.color = '#374151';
                  e.target.style.transform = 'translateX(0)';
                }}>
                💰 Process Payroll
              </button>
              <button 
                onClick={() => window.location.href = '/incidents'}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '0.5rem 1rem',
                  fontSize: '0.875rem',
                  color: '#374151',
                  backgroundColor: 'transparent',
                  border: 'none',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseOver={(e) => {
                  e.target.style.backgroundColor = '#fef2f2';
                  e.target.style.color = '#dc2626';
                  e.target.style.transform = 'translateX(4px)';
                }}
                onMouseOut={(e) => {
                  e.target.style.backgroundColor = 'transparent';
                  e.target.style.color = '#374151';
                  e.target.style.transform = 'translateX(0)';
                }}>
                ⚠️ Report Incident
              </button>
              <button 
                onClick={() => alert('Reports feature coming soon!')}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '0.5rem 1rem',
                  fontSize: '0.875rem',
                  color: '#374151',
                  backgroundColor: 'transparent',
                  border: 'none',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseOver={(e) => {
                  e.target.style.backgroundColor = '#faf5ff';
                  e.target.style.color = '#7c3aed';
                  e.target.style.transform = 'translateX(4px)';
                }}
                onMouseOut={(e) => {
                  e.target.style.backgroundColor = 'transparent';
                  e.target.style.color = '#374151';
                  e.target.style.transform = 'translateX(0)';
                }}>
                📊 Generate Reports
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;