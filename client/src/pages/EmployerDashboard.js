import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import jobService from '../services/jobService';
import './EmployerDashboard.css';

const EmployerDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [user, setUser] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // Initialize filter state

  useEffect(() => {
    const userData = authService.getUser();
    setUser(userData);
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const response = await jobService.getMyJobs();
      setJobs(response.jobs || []);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCloneJob = async (jobId) => {
    try {
      await jobService.cloneJob(jobId);
      await fetchJobs();
      alert('Job cloned successfully!');
    } catch (error) {
      alert('Failed to clone job');
    }
  };

  const handleArchiveJob = async (jobId) => {
    try {
      await jobService.updateJob(jobId, { status: 'archived' });
      await fetchJobs();
      alert('Job archived successfully!');
    } catch (error) {
      alert('Failed to archive job');
    }
  };

  const handleViewApplications = (jobId) => {
    navigate(`/job-applications/${jobId}`);
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
      navigate('/');
    }
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'active': return '#28a745';
      case 'draft': return '#ffc107';
      case 'expired': return '#dc3545';
      case 'archived': return '#6c757d';
      default: return '#6c757d';
    }
  };

  const getScoreColor = (score) => {
    if (score >= 90) return '#28a745';
    if (score >= 80) return '#ffc107';
    return '#dc3545';
  };

  const [candidates] = useState([
    {
      id: 1,
      candidateName: 'Sarah Johnson',
      position: 'Senior React Developer',
      experience: '5 years',
      score: 95,
      appliedDate: '2024-01-20'
    },
    {
      id: 2,
      candidateName: 'Michael Chen',
      position: 'Senior React Developer',
      experience: '7 years',
      score: 88,
      appliedDate: '2024-01-19'
    },
    {
      id: 3,
      candidateName: 'Emily Davis',
      position: 'UI/UX Designer',
      experience: '4 years',
      score: 92,
      appliedDate: '2024-01-18'
    }
  ]);

  const filteredJobs = jobs.filter(job => {
    if (filter === 'all') return true;
    return job.status === filter;
  });

  return (
    <div className="employer-dashboard">
      <div className="dashboard-header">
        <div className="container">
          <div className="header-content">
            <div className="company-welcome">
              <h1>Welcome back, {user ? user.companyName || user.firstName : 'Company'}!</h1>
              <p>Manage your hiring pipeline and find the best talent</p>
            </div>
            <div className="quick-actions">
              <button className="action-btn primary" onClick={() => navigate('/create-job')}>Post New Job</button>
              <button className="action-btn secondary">View Analytics</button>
              <button className="action-btn logout" onClick={handleLogout}>Logout</button>
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-nav">
        <div className="container">
          <div className="nav-tabs">
            <button
              className={`tab-button ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              📊 Overview
            </button>
            <button
              className={`tab-button ${activeTab === 'jobs' ? 'active' : ''}`}
              onClick={() => setActiveTab('jobs')}
            >
              💼 Job Postings
            </button>
            <button
              className={`tab-button ${activeTab === 'candidates' ? 'active' : ''}`}
              onClick={() => setActiveTab('candidates')}
            >
              👥 Candidates
            </button>
            <button
              className={`tab-button ${activeTab === 'analytics' ? 'active' : ''}`}
              onClick={() => setActiveTab('analytics')}
            >
              📈 Analytics
            </button>
            <button
              className={`tab-button ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
              ⚙️ Settings
            </button>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="container">
          {activeTab === 'overview' && (
            <div className="overview-content">
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon">💼</div>
                  <div className="stat-content">
                    <h3>{jobs.filter(job => job.status === 'active').length}</h3>
                    <p>Active Jobs</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">👥</div>
                  <div className="stat-content">
                    <h3>{jobs.reduce((sum, job) => sum + (job.applications ? job.applications.length : 0), 0)}</h3>
                    <p>Total Applications</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">👁️</div>
                  <div className="stat-content">
                    <h3>{jobs.reduce((sum, job) => sum + (job.views || 0), 0)}</h3>
                    <p>Profile Views</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">🎯</div>
                  <div className="stat-content">
                    <h3>8</h3>
                    <p>Hires This Month</p>
                  </div>
                </div>
              </div>

              <div className="dashboard-sections">
                <div className="section">
                  <h2>Recent Job Postings</h2>
                  <div className="jobs-list">
                    {jobs.slice(0, 3).map(job => (
                      <div key={job._id} className="job-item">
                        <div className="job-info">
                          <h4>{job.title}</h4>
                          <p>{job.salaryMin && job.salaryMax ? `${job.currency} ${job.salaryMin} - ${job.salaryMax}` : 'Salary not specified'}</p>
                          <span className="job-stats">{job.applications ? job.applications.length : 0} applications • {job.views || 0} views</span>
                        </div>
                        <div className="job-status">
                          <span
                            className="status-badge"
                            style={{ backgroundColor: getStatusColor(job.status) }}
                          >
                            {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                          </span>
                          <span className="posted-date">Posted: {new Date(job.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button className="view-all-btn" onClick={() => setActiveTab('jobs')}>View All Jobs</button>
                </div>

                <div className="section">
                  <h2>Want to get directly in touch with a certain candidate?</h2>
                  <div className="messaging-section">
                    <p>Connect with potential employees through our secure messaging platform. Build relationships and discuss opportunities in real-time.</p>
                    <button
                      className="messaging-btn"
                      onClick={() => navigate('/messages')}
                    >
                      💬 Open Messaging Center
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'jobs' && (
            <div className="jobs-content">
              <div className="jobs-header">
                <h2>Job Postings Management</h2>
                <div className="job-actions">
                  <button className="action-btn primary" onClick={() => navigate('/create-job')}>Post New Job</button>
                  <select className="filter-select" value={filter} onChange={(e) => setFilter(e.target.value)}>
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="draft">Draft</option>
                    <option value="expired">Expired</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>
              {loading ? (
                <div className="loading-spinner"></div>
              ) : (
                <div className="jobs-grid">
                  {filteredJobs.map(job => (
                    <div key={job._id} className="job-card">
                      <div className="card-header">
                        <h3>{job.title}</h3>
                        <span className="status-badge" style={{
                          backgroundColor: getStatusColor(job.status)
                        }}>
                          {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                        </span>
                      </div>
                      <div className="card-content">
                        <div className="salary">
                          {job.salaryMin && job.salaryMax
                            ? `${job.currency} ${job.salaryMin.toLocaleString()} - ${job.salaryMax.toLocaleString()}`
                            : 'Salary not specified'
                          }
                        </div>
                        <p><strong>Location:</strong> {job.location}</p>
                        <p><strong>Applications:</strong> {job.applications ? job.applications.length : 0}</p>
                        <p><strong>Views:</strong> {job.views || 0}</p>
                        <p className="posted-date">Posted: {new Date(job.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className="card-actions">
                        <button
                          className="action-btn primary"
                          onClick={() => handleViewApplications(job._id)}
                        >
                          View Applications ({job.applications ? job.applications.length : 0})
                        </button>
                        <button
                          className="action-btn secondary"
                          onClick={() => navigate(`/create-job?edit=${job._id}`)}
                        >
                          Edit
                        </button>
                        <button
                          className="action-btn secondary"
                          onClick={() => handleCloneJob(job._id)}
                        >
                          Clone
                        </button>
                        <button
                          className="action-btn danger"
                          onClick={() => handleArchiveJob(job._id)}
                        >
                          Archive
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'candidates' && (
            <div className="candidates-content">
              <h2>Candidate Pipeline</h2>
              <div className="pipeline-filters">
                <select className="filter-select">
                  <option>All Positions</option>
                  <option>Senior React Developer</option>
                  <option>Product Manager</option>
                  <option>UI/UX Designer</option>
                </select>
                <select className="filter-select">
                  <option>All Stages</option>
                  <option>Applied</option>
                  <option>Screening</option>
                  <option>Interview</option>
                  <option>Offer</option>
                </select>
              </div>
              <div className="candidates-grid">
                {candidates.map(candidate => (
                  <div key={candidate.id} className="candidate-card">
                    <div className="candidate-avatar">
                      {candidate.candidateName.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div className="candidate-details">
                      <h3>{candidate.candidateName}</h3>
                      <p>{candidate.position}</p>
                      <p className="experience">{candidate.experience} experience</p>
                      <div className="match-score">
                        <span>Match: </span>
                        <span
                          className="score"
                          style={{ color: getScoreColor(candidate.score) }}
                        >
                          {candidate.score}%
                        </span>
                      </div>
                    </div>
                    <div className="candidate-actions">
                      <button className="action-btn secondary">View Profile</button>
                      <button className="action-btn primary">Schedule Interview</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="analytics-content">
              <h2>Recruitment Analytics</h2>
              <div className="analytics-grid">
                <div className="analytics-card">
                  <h3>Application Trends</h3>
                  <div className="chart-placeholder">
                    📊 Chart showing application trends over time
                  </div>
                </div>
                <div className="analytics-card">
                  <h3>Source Performance</h3>
                  <div className="source-stats">
                    <div className="source-item">
                      <span>Harper & Whitman Platform</span>
                      <span className="percentage">65%</span>
                    </div>
                    <div className="source-item">
                      <span>Employee Referrals</span>
                      <span className="percentage">20%</span>
                    </div>
                    <div className="source-item">
                      <span>Social Media</span>
                      <span className="percentage">15%</span>
                    </div>
                  </div>
                </div>
                <div className="analytics-card">
                  <h3>Time to Hire</h3>
                  <div className="time-stats">
                    <div className="time-metric">
                      <span className="metric-value">18</span>
                      <span className="metric-label">Average Days</span>
                    </div>
                    <div className="time-metric">
                      <span className="metric-value">12</span>
                      <span className="metric-label">Best Case</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="settings-content">
              <h2>Company Settings</h2>
              <div className="settings-sections">
                <div className="settings-section">
                  <h3>Company Information</h3>
                  <div className="form-grid">
                    <input type="text" placeholder="Company Name" defaultValue="TechCorp Solutions" />
                    <input type="text" placeholder="Industry" defaultValue="Technology" />
                    <input type="text" placeholder="Company Size" defaultValue="100-500 employees" />
                    <input type="text" placeholder="Website" defaultValue="www.techcorp.com" />
                  </div>
                </div>
                <div className="settings-section">
                  <h3>Notification Preferences</h3>
                  <div className="notification-options">
                    <label className="checkbox-label">
                      <input type="checkbox" defaultChecked />
                      <span>Email notifications for new applications</span>
                    </label>
                    <label className="checkbox-label">
                      <input type="checkbox" defaultChecked />
                      <span>Weekly analytics reports</span>
                    </label>
                    <label className="checkbox-label">
                      <input type="checkbox" />
                      <span>SMS notifications for urgent updates</span>
                    </label>
                  </div>
                </div>
                <div className="settings-section">
                  <h3>Hiring Preferences</h3>
                  <div className="form-grid">
                    <select>
                      <option>Remote Work Policy</option>
                      <option>Fully Remote</option>
                      <option>Hybrid</option>
                      <option>On-site Only</option>
                    </select>
                    <select>
                      <option>Preferred Experience Level</option>
                      <option>Entry Level</option>
                      <option>Mid Level</option>
                      <option>Senior Level</option>
                    </select>
                  </div>
                </div>
              </div>
              <button className="save-settings-btn">Save Changes</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployerDashboard;