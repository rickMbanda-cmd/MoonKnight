
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import jobService from '../services/jobService';
import './CreateJob.css';

const CreateJob = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [jobData, setJobData] = useState({
    title: '',
    department: '',
    location: '',
    employmentType: 'full-time',
    workArrangement: 'onsite',
    salaryMin: '',
    salaryMax: '',
    currency: 'USD',
    description: '',
    responsibilities: [],
    requirements: [],
    preferredQualifications: [],
    benefits: [],
    applicationDeadline: '',
    startDate: '',
    category: '',
    experienceLevel: '',
    educationLevel: ''
  });

  const [currentInput, setCurrentInput] = useState({
    responsibility: '',
    requirement: '',
    qualification: '',
    benefit: ''
  });

  const categories = [
    'Technology', 'Healthcare', 'Finance', 'Education', 'Transportation',
    'Retail', 'Manufacturing', 'Hospitality', 'Construction', 'Government', 'Other'
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setJobData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCurrentInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentInput(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const addArrayItem = (arrayName, inputName) => {
    const value = currentInput[inputName].trim();
    if (value) {
      setJobData(prev => ({
        ...prev,
        [arrayName]: [...prev[arrayName], value]
      }));
      setCurrentInput(prev => ({
        ...prev,
        [inputName]: ''
      }));
    }
  };

  const removeArrayItem = (arrayName, index) => {
    setJobData(prev => ({
      ...prev,
      [arrayName]: prev[arrayName].filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const result = await jobService.createJob(jobData);
      setMessage({ type: 'success', text: 'Job posted successfully!' });
      setTimeout(() => {
        navigate('/employer-dashboard');
      }, 2000);
    } catch (error) {
      console.error('Error creating job:', error);
      setMessage({ type: 'error', text: error.message || 'Failed to create job posting' });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDraft = async () => {
    setLoading(true);
    try {
      const draftData = { ...jobData, status: 'draft' };
      await jobService.createJob(draftData);
      setMessage({ type: 'success', text: 'Draft saved successfully!' });
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Failed to save draft' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-job-page">
      <div className="container">
        <div className="page-header">
          <div className="header-navigation">
            <button className="back-btn" onClick={() => navigate('/employer-dashboard')}>
              ← Back to Recruiter Dashboard
            </button>
          </div>
          <h1>Create Job Posting</h1>
          <p>Attract the best talent with a compelling job description</p>
        </div>

        {message.text && (
          <div className={`message ${message.type}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="job-form">
          <div className="form-sections">
            
            {/* Basic Information */}
            <div className="form-section">
              <h2>Basic Information</h2>
              <div className="form-grid">
                <div className="form-group">
                  <label>Job Title *</label>
                  <input
                    type="text"
                    name="title"
                    value={jobData.title}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g., Senior Software Engineer"
                  />
                </div>
                <div className="form-group">
                  <label>Department</label>
                  <input
                    type="text"
                    name="department"
                    value={jobData.department}
                    onChange={handleInputChange}
                    placeholder="e.g., Engineering, Sales, HR"
                  />
                </div>
                <div className="form-group">
                  <label>Category *</label>
                  <select
                    name="category"
                    value={jobData.category}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Location *</label>
                  <input
                    type="text"
                    name="location"
                    value={jobData.location}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g., New York, NY or Remote"
                  />
                </div>
              </div>
            </div>

            {/* Employment Details */}
            <div className="form-section">
              <h2>Employment Details</h2>
              <div className="form-grid">
                <div className="form-group">
                  <label>Employment Type *</label>
                  <select
                    name="employmentType"
                    value={jobData.employmentType}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="full-time">Full-time</option>
                    <option value="part-time">Part-time</option>
                    <option value="contract">Contract</option>
                    <option value="freelance">Freelance</option>
                    <option value="internship">Internship</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Work Arrangement</label>
                  <select
                    name="workArrangement"
                    value={jobData.workArrangement}
                    onChange={handleInputChange}
                  >
                    <option value="onsite">On-site</option>
                    <option value="remote">Remote</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Experience Level</label>
                  <select
                    name="experienceLevel"
                    value={jobData.experienceLevel}
                    onChange={handleInputChange}
                  >
                    <option value="">Select Level</option>
                    <option value="entry-level">Entry Level (0-1 years)</option>
                    <option value="junior">Junior (1-3 years)</option>
                    <option value="mid-level">Mid-Level (3-5 years)</option>
                    <option value="senior">Senior (5-10 years)</option>
                    <option value="executive">Executive (10+ years)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Education Level</label>
                  <select
                    name="educationLevel"
                    value={jobData.educationLevel}
                    onChange={handleInputChange}
                  >
                    <option value="">Select Education</option>
                    <option value="high-school">High School</option>
                    <option value="certificate">Certificate/Diploma</option>
                    <option value="associates">Associate Degree</option>
                    <option value="bachelors">Bachelor's Degree</option>
                    <option value="masters">Master's Degree</option>
                    <option value="doctorate">Doctorate/PhD</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Compensation */}
            <div className="form-section">
              <h2>Compensation</h2>
              <div className="salary-range">
                <div className="form-group">
                  <label>Minimum Salary</label>
                  <div className="salary-input">
                    <select
                      name="currency"
                      value={jobData.currency}
                      onChange={handleInputChange}
                      className="currency-select"
                    >
                      <option value="USD">USD</option>
                      <option value="EUR">EUR</option>
                      <option value="GBP">GBP</option>
                      <option value="CAD">CAD</option>
                    </select>
                    <input
                      type="number"
                      name="salaryMin"
                      value={jobData.salaryMin}
                      onChange={handleInputChange}
                      placeholder="50000"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Maximum Salary</label>
                  <div className="salary-input">
                    <span className="currency-display">{jobData.currency}</span>
                    <input
                      type="number"
                      name="salaryMax"
                      value={jobData.salaryMax}
                      onChange={handleInputChange}
                      placeholder="80000"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Job Description */}
            <div className="form-section">
              <h2>Job Description</h2>
              <div className="form-group full-width">
                <label>Job Description *</label>
                <textarea
                  name="description"
                  value={jobData.description}
                  onChange={handleInputChange}
                  rows="6"
                  required
                  placeholder="Provide a compelling overview of the role, company culture, and what makes this opportunity exciting..."
                />
              </div>
            </div>

            {/* Responsibilities */}
            <div className="form-section">
              <h2>Key Responsibilities</h2>
              <div className="array-input-section">
                <div className="input-with-button">
                  <input
                    type="text"
                    name="responsibility"
                    value={currentInput.responsibility}
                    onChange={handleCurrentInputChange}
                    placeholder="Add a key responsibility..."
                  />
                  <button
                    type="button"
                    onClick={() => addArrayItem('responsibilities', 'responsibility')}
                    className="add-item-btn"
                  >
                    Add
                  </button>
                </div>
                <div className="items-list">
                  {jobData.responsibilities.map((item, index) => (
                    <div key={index} className="list-item">
                      <span>• {item}</span>
                      <button
                        type="button"
                        onClick={() => removeArrayItem('responsibilities', index)}
                        className="remove-item-btn"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Requirements */}
            <div className="form-section">
              <h2>Requirements</h2>
              <div className="array-input-section">
                <div className="input-with-button">
                  <input
                    type="text"
                    name="requirement"
                    value={currentInput.requirement}
                    onChange={handleCurrentInputChange}
                    placeholder="Add a requirement..."
                  />
                  <button
                    type="button"
                    onClick={() => addArrayItem('requirements', 'requirement')}
                    className="add-item-btn"
                  >
                    Add
                  </button>
                </div>
                <div className="items-list">
                  {jobData.requirements.map((item, index) => (
                    <div key={index} className="list-item">
                      <span>• {item}</span>
                      <button
                        type="button"
                        onClick={() => removeArrayItem('requirements', index)}
                        className="remove-item-btn"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Preferred Qualifications */}
            <div className="form-section">
              <h2>Preferred Qualifications</h2>
              <div className="array-input-section">
                <div className="input-with-button">
                  <input
                    type="text"
                    name="qualification"
                    value={currentInput.qualification}
                    onChange={handleCurrentInputChange}
                    placeholder="Add a preferred qualification..."
                  />
                  <button
                    type="button"
                    onClick={() => addArrayItem('preferredQualifications', 'qualification')}
                    className="add-item-btn"
                  >
                    Add
                  </button>
                </div>
                <div className="items-list">
                  {jobData.preferredQualifications.map((item, index) => (
                    <div key={index} className="list-item">
                      <span>• {item}</span>
                      <button
                        type="button"
                        onClick={() => removeArrayItem('preferredQualifications', index)}
                        className="remove-item-btn"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Benefits */}
            <div className="form-section">
              <h2>Benefits & Perks</h2>
              <div className="array-input-section">
                <div className="input-with-button">
                  <input
                    type="text"
                    name="benefit"
                    value={currentInput.benefit}
                    onChange={handleCurrentInputChange}
                    placeholder="Add a benefit or perk..."
                  />
                  <button
                    type="button"
                    onClick={() => addArrayItem('benefits', 'benefit')}
                    className="add-item-btn"
                  >
                    Add
                  </button>
                </div>
                <div className="items-list">
                  {jobData.benefits.map((item, index) => (
                    <div key={index} className="list-item">
                      <span>• {item}</span>
                      <button
                        type="button"
                        onClick={() => removeArrayItem('benefits', index)}
                        className="remove-item-btn"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Timeline */}
            <div className="form-section">
              <h2>Timeline</h2>
              <div className="form-grid">
                <div className="form-group">
                  <label>Application Deadline *</label>
                  <input
                    type="date"
                    name="applicationDeadline"
                    value={jobData.applicationDeadline}
                    onChange={handleInputChange}
                    required
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div className="form-group">
                  <label>Expected Start Date</label>
                  <input
                    type="date"
                    name="startDate"
                    value={jobData.startDate}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
            </div>

          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={handleSaveDraft}
              className="draft-btn"
              disabled={loading}
            >
              Save as Draft
            </button>
            <div className="primary-actions">
              <button
                type="button"
                onClick={() => navigate('/employer-dashboard')}
                className="cancel-btn"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="publish-btn"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="loading-spinner"></div>
                    Publishing...
                  </>
                ) : (
                  'Publish Job'
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateJob;
