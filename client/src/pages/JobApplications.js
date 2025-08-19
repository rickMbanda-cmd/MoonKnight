
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import jobService from '../services/jobService';
import './JobApplications.css';

const JobApplications = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [jobTitle, setJobTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showInterviewModal, setShowInterviewModal] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [interviewDate, setInterviewDate] = useState('');
  const [interviewNotes, setInterviewNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    fetchApplications();
  }, [jobId]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const response = await jobService.getJobApplications(jobId);
      setApplications(response.applications || []);
      setJobTitle(response.jobTitle || '');
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (applicationId, newStatus, additionalData = {}) => {
    try {
      await jobService.updateApplicationStatus(jobId, applicationId, {
        status: newStatus,
        ...additionalData
      });
      
      setApplications(prev => 
        prev.map(app => 
          app._id === applicationId 
            ? { ...app, status: newStatus, ...additionalData }
            : app
        )
      );
      
      setShowInterviewModal(false);
      setSelectedApplication(null);
      setInterviewDate('');
      setInterviewNotes('');
      setRejectionReason('');
    } catch (error) {
      console.error('Error updating application status:', error);
      alert('Failed to update application status');
    }
  };

  const openInterviewModal = (application) => {
    setSelectedApplication(application);
    setShowInterviewModal(true);
  };

  const scheduleInterview = () => {
    if (!interviewDate) {
      alert('Please select an interview date');
      return;
    }
    
    handleStatusUpdate(selectedApplication._id, 'interviewed', {
      interviewDate,
      interviewNotes
    });
  };

  const rejectApplication = () => {
    if (!rejectionReason) {
      alert('Please provide a rejection reason');
      return;
    }
    
    handleStatusUpdate(selectedApplication._id, 'rejected', {
      rejectionReason
    });
  };

  const filteredApplications = applications.filter(app => {
    if (filter === 'all') return true;
    return app.status === filter;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'applied': return '#6366f1';
      case 'shortlisted': return '#f59e0b';
      case 'interviewed': return '#10b981';
      case 'rejected': return '#ef4444';
      case 'hired': return '#059669';
      default: return '#6b7280';
    }
  };

  if (loading) {
    return (
      <div className="applications-page">
        <div className="container">
          <div className="loading-spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="applications-page">
      <div className="container">
        <div className="page-header">
          <button className="back-btn" onClick={() => navigate('/employer-dashboard')}>
            ← Back to Dashboard
          </button>
          <h1>Applications for: {jobTitle}</h1>
          <p>{applications.length} total applications</p>
        </div>

        <div className="applications-filters">
          <div className="filter-tabs">
            <button 
              className={filter === 'all' ? 'active' : ''}
              onClick={() => setFilter('all')}
            >
              All ({applications.length})
            </button>
            <button 
              className={filter === 'applied' ? 'active' : ''}
              onClick={() => setFilter('applied')}
            >
              New ({applications.filter(a => a.status === 'applied').length})
            </button>
            <button 
              className={filter === 'shortlisted' ? 'active' : ''}
              onClick={() => setFilter('shortlisted')}
            >
              Shortlisted ({applications.filter(a => a.status === 'shortlisted').length})
            </button>
            <button 
              className={filter === 'interviewed' ? 'active' : ''}
              onClick={() => setFilter('interviewed')}
            >
              Interviewed ({applications.filter(a => a.status === 'interviewed').length})
            </button>
            <button 
              className={filter === 'rejected' ? 'active' : ''}
              onClick={() => setFilter('rejected')}
            >
              Rejected ({applications.filter(a => a.status === 'rejected').length})
            </button>
          </div>
        </div>

        <div className="applications-grid">
          {filteredApplications.map(application => (
            <div key={application._id} className="application-card">
              <div className="applicant-header">
                <div className="applicant-info">
                  <h3>{application.applicant.firstName} {application.applicant.lastName}</h3>
                  <p className="email">{application.applicant.email}</p>
                  <p className="phone">{application.applicant.phone}</p>
                </div>
                <div 
                  className="status-badge"
                  style={{ backgroundColor: getStatusColor(application.status) }}
                >
                  {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                </div>
              </div>

              <div className="applicant-details">
                <div className="detail-section">
                  <h4>Education</h4>
                  <p>{application.applicant.educationLevel || 'Not specified'}</p>
                </div>
                <div className="detail-section">
                  <h4>Experience</h4>
                  <p>{application.applicant.experience || 'Not specified'}</p>
                </div>
                {application.applicant.skills && application.applicant.skills.length > 0 && (
                  <div className="detail-section">
                    <h4>Skills</h4>
                    <div className="skills-tags">
                      {application.applicant.skills.slice(0, 5).map((skill, index) => (
                        <span key={index} className="skill-tag">{skill}</span>
                      ))}
                      {application.applicant.skills.length > 5 && (
                        <span className="skill-tag">+{application.applicant.skills.length - 5} more</span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {application.coverLetter && (
                <div className="cover-letter">
                  <h4>Cover Letter</h4>
                  <p>{application.coverLetter}</p>
                </div>
              )}

              <div className="application-actions">
                {application.status === 'applied' && (
                  <>
                    <button 
                      className="action-btn shortlist"
                      onClick={() => handleStatusUpdate(application._id, 'shortlisted')}
                    >
                      Shortlist
                    </button>
                    <button 
                      className="action-btn interview"
                      onClick={() => openInterviewModal(application)}
                    >
                      Schedule Interview
                    </button>
                    <button 
                      className="action-btn reject"
                      onClick={() => {
                        setSelectedApplication(application);
                        const reason = prompt('Rejection reason:');
                        if (reason) {
                          handleStatusUpdate(application._id, 'rejected', { rejectionReason: reason });
                        }
                      }}
                    >
                      Reject
                    </button>
                  </>
                )}
                {application.status === 'shortlisted' && (
                  <>
                    <button 
                      className="action-btn interview"
                      onClick={() => openInterviewModal(application)}
                    >
                      Schedule Interview
                    </button>
                    <button 
                      className="action-btn reject"
                      onClick={() => {
                        setSelectedApplication(application);
                        const reason = prompt('Rejection reason:');
                        if (reason) {
                          handleStatusUpdate(application._id, 'rejected', { rejectionReason: reason });
                        }
                      }}
                    >
                      Reject
                    </button>
                  </>
                )}
                {application.status === 'interviewed' && (
                  <button 
                    className="action-btn hire"
                    onClick={() => handleStatusUpdate(application._id, 'hired')}
                  >
                    Hire
                  </button>
                )}
              </div>

              <div className="application-meta">
                <small>Applied: {new Date(application.appliedAt).toLocaleDateString()}</small>
                {application.interviewDate && (
                  <small>Interview: {new Date(application.interviewDate).toLocaleDateString()}</small>
                )}
              </div>
            </div>
          ))}
        </div>

        {filteredApplications.length === 0 && (
          <div className="no-applications">
            <h3>No applications found</h3>
            <p>No applications match the current filter</p>
          </div>
        )}

        {/* Interview Modal */}
        {showInterviewModal && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-header">
                <h3>Schedule Interview</h3>
                <button 
                  className="close-btn"
                  onClick={() => setShowInterviewModal(false)}
                >
                  ×
                </button>
              </div>
              <div className="modal-body">
                <div className="form-group">
                  <label>Interview Date & Time</label>
                  <input
                    type="datetime-local"
                    value={interviewDate}
                    onChange={(e) => setInterviewDate(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Notes (Optional)</label>
                  <textarea
                    value={interviewNotes}
                    onChange={(e) => setInterviewNotes(e.target.value)}
                    placeholder="Interview instructions, meeting link, etc."
                    rows="4"
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button 
                  className="cancel-btn"
                  onClick={() => setShowInterviewModal(false)}
                >
                  Cancel
                </button>
                <button 
                  className="confirm-btn"
                  onClick={scheduleInterview}
                >
                  Schedule Interview
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default JobApplications;
