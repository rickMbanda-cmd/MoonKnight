
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import './Profile.css';

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('personal');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    location: '',
    bio: '',
    dateOfBirth: '',
    gender: '',
    nationality: '',
    skills: [],
    educationLevel: '',
    experienceLevel: '',
    currentIndustry: '',
    employmentStatus: '',
    professionalSummary: '',
    coreSkills: '',
    technicalSkills: '',
    softSkills: '',
    portfolioUrl: '',
    coverLetter: '',
    portfolio: {
      linkedin: '',
      github: '',
      website: '',
      portfolio: ''
    },
    education: [],
    workExperience: [],
    languages: [],
    certifications: [],
    preferences: {
      jobType: 'full-time',
      workLocation: 'hybrid',
      salaryExpectation: {
        min: '',
        max: '',
        currency: 'USD'
      },
      availableFrom: ''
    }
  });
  const [profilePicture, setProfilePicture] = useState(null);
  const [resume, setResume] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    const userData = authService.getUser();
    if (!userData) {
      navigate('/login');
      return;
    }
    
    setUser(userData);
    loadUserProfile();
  }, [navigate]);

  const loadUserProfile = async () => {
    try {
      const response = await authService.getCurrentUser();
      const userData = response.user;
      
      setFormData({
        firstName: userData.firstName || '',
        lastName: userData.lastName || '',
        email: userData.email || '',
        phone: userData.phone || '',
        location: userData.location || '',
        bio: userData.bio || '',
        dateOfBirth: userData.dateOfBirth ? userData.dateOfBirth.split('T')[0] : '',
        gender: userData.gender || '',
        nationality: userData.nationality || '',
        skills: userData.skills || [],
        portfolio: userData.portfolio || {
          linkedin: '',
          github: '',
          website: '',
          portfolio: ''
        },
        education: userData.education || [],
        workExperience: userData.workExperience || [],
        languages: userData.languages || [],
        certifications: userData.certifications || [],
        preferences: userData.preferences || {
          jobType: 'full-time',
          workLocation: 'hybrid',
          salaryExpectation: {
            min: '',
            max: '',
            currency: 'USD'
          },
          availableFrom: ''
        }
      });
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const handleChange = (e) => {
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

  const handleArrayChange = (arrayName, index, field, value) => {
    setFormData(prev => ({
      ...prev,
      [arrayName]: prev[arrayName].map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const addArrayItem = (arrayName, template) => {
    setFormData(prev => ({
      ...prev,
      [arrayName]: [...prev[arrayName], template]
    }));
  };

  const removeArrayItem = (arrayName, index) => {
    setFormData(prev => ({
      ...prev,
      [arrayName]: prev[arrayName].filter((_, i) => i !== index)
    }));
  };

  const handleSkillsChange = (e) => {
    const skills = e.target.value.split(',').map(skill => skill.trim()).filter(skill => skill);
    setFormData(prev => ({ ...prev, skills }));
  };

  const handleFileUpload = async (file, type) => {
    const formDataUpload = new FormData();
    formDataUpload.append(type, file);

    try {
      const response = await authService.uploadFile(formDataUpload, type);
      if (type === 'profilePicture') {
        setMessage({ type: 'success', text: 'Profile picture updated successfully!' });
        // Update the user state with new profile picture
        setUser(prev => ({ ...prev, profilePicture: response.profilePicture }));
      } else if (type === 'resume') {
        setMessage({ type: 'success', text: 'Resume uploaded and parsed successfully!' });
        // Update the user state with new resume
        setUser(prev => ({ ...prev, resume: response.resume }));
      }
      // Reload the profile to get updated data
      await loadUserProfile();
    } catch (error) {
      console.error('Upload error:', error);
      const errorMessage = error.message || `Failed to upload ${type}`;
      setMessage({ type: 'error', text: errorMessage });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      await authService.updateProfile(formData);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to update profile' });
    } finally {
      setLoading(false);
    }
  };

  const renderPersonalInfo = () => (
    <div className="tab-content">
      <h3>Personal Information</h3>
      <div className="form-grid">
        <div className="form-group">
          <label>First Name</label>
          <input
            type="text"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label>Last Name</label>
          <input
            type="text"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label>Phone</label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
          />
        </div>
        <div className="form-group">
          <label>Location</label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
          />
        </div>
        <div className="form-group">
          <label>Date of Birth</label>
          <input
            type="date"
            name="dateOfBirth"
            value={formData.dateOfBirth}
            onChange={handleChange}
          />
        </div>
        <div className="form-group">
          <label>Gender</label>
          <select name="gender" value={formData.gender} onChange={handleChange}>
            <option value="">Select Gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div className="form-group">
          <label>Nationality</label>
          <input
            type="text"
            name="nationality"
            value={formData.nationality}
            onChange={handleChange}
          />
        </div>
      </div>
      <div className="form-group full-width">
        <label>Bio</label>
        <textarea
          name="bio"
          value={formData.bio}
          onChange={handleChange}
          rows="4"
          maxLength="500"
          placeholder="Tell us about yourself..."
        />
        <small>{formData.bio.length}/500 characters</small>
      </div>
    </div>
  );

  const renderProfessionalInfo = () => (
    <div className="tab-content">
      <h3>Professional Information</h3>
      
      <div className="form-section">
        <h4>Professional Summary</h4>
        <div className="form-grid">
          <div className="form-group">
            <label>Education Level</label>
            <select
              name="educationLevel"
              value={formData.educationLevel || ''}
              onChange={handleChange}
            >
              <option value="">Select Education Level</option>
              <option value="high-school">High School</option>
              <option value="certificate">Certificate/Diploma</option>
              <option value="associates">Associate Degree</option>
              <option value="bachelors">Bachelor's Degree</option>
              <option value="masters">Master's Degree</option>
              <option value="doctorate">Doctorate/PhD</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="form-group">
            <label>Years of Experience</label>
            <select
              name="experienceLevel"
              value={formData.experienceLevel || ''}
              onChange={handleChange}
            >
              <option value="">Select Experience</option>
              <option value="entry-level">Entry Level (0-1 years)</option>
              <option value="junior">Junior (1-3 years)</option>
              <option value="mid-level">Mid-Level (3-5 years)</option>
              <option value="senior">Senior (5-10 years)</option>
              <option value="expert">Expert (10+ years)</option>
            </select>
          </div>
          <div className="form-group">
            <label>Current Industry</label>
            <select
              name="currentIndustry"
              value={formData.currentIndustry || ''}
              onChange={handleChange}
            >
              <option value="">Select Industry</option>
              <option value="technology">Technology</option>
              <option value="healthcare">Healthcare</option>
              <option value="finance">Finance</option>
              <option value="education">Education</option>
              <option value="transportation">Transportation</option>
              <option value="retail">Retail</option>
              <option value="manufacturing">Manufacturing</option>
              <option value="hospitality">Hospitality</option>
              <option value="construction">Construction</option>
              <option value="government">Government</option>
              <option value="non-profit">Non-Profit</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="form-group">
            <label>Employment Status</label>
            <select
              name="employmentStatus"
              value={formData.employmentStatus || ''}
              onChange={handleChange}
            >
              <option value="">Select Status</option>
              <option value="employed">Currently Employed</option>
              <option value="unemployed">Unemployed</option>
              <option value="student">Student</option>
              <option value="freelancer">Freelancer</option>
              <option value="retired">Retired</option>
            </select>
          </div>
        </div>
        <div className="form-group full-width">
          <label>Professional Summary</label>
          <textarea
            name="professionalSummary"
            value={formData.professionalSummary || ''}
            onChange={handleChange}
            rows="4"
            maxLength="800"
            placeholder="Briefly describe your professional background, key achievements, and career objectives..."
          />
          <small>{(formData.professionalSummary || '').length}/800 characters</small>
        </div>
      </div>

      <div className="form-section">
        <h4>Skills & Competencies</h4>
        <div className="skills-container">
          <div className="form-group">
            <label>Core Skills</label>
            <textarea
              name="coreSkills"
              value={formData.coreSkills || ''}
              onChange={handleChange}
              rows="3"
              placeholder="e.g., Customer Service, Team Leadership, Problem Solving, Microsoft Office, Communication..."
            />
          </div>
          <div className="form-group">
            <label>Technical Skills (if applicable)</label>
            <textarea
              name="technicalSkills"
              value={formData.technicalSkills || ''}
              onChange={handleChange}
              rows="3"
              placeholder="e.g., Software, Tools, Equipment, Programming Languages, Certifications..."
            />
          </div>
          <div className="form-group">
            <label>Soft Skills</label>
            <textarea
              name="softSkills"
              value={formData.softSkills || ''}
              onChange={handleChange}
              rows="3"
              placeholder="e.g., Leadership, Time Management, Adaptability, Critical Thinking..."
            />
          </div>
        </div>
      </div>

      <div className="form-section">
        <h4>Work Experience</h4>
        {formData.workExperience.map((exp, index) => (
          <div key={index} className="array-item">
            <div className="form-grid">
              <div className="form-group">
                <label>Company</label>
                <input
                  type="text"
                  value={exp.company || ''}
                  onChange={(e) => handleArrayChange('workExperience', index, 'company', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Position</label>
                <input
                  type="text"
                  value={exp.position || ''}
                  onChange={(e) => handleArrayChange('workExperience', index, 'position', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Start Date</label>
                <input
                  type="date"
                  value={exp.startDate ? exp.startDate.split('T')[0] : ''}
                  onChange={(e) => handleArrayChange('workExperience', index, 'startDate', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>End Date</label>
                <input
                  type="date"
                  value={exp.endDate ? exp.endDate.split('T')[0] : ''}
                  onChange={(e) => handleArrayChange('workExperience', index, 'endDate', e.target.value)}
                  disabled={exp.current}
                />
              </div>
            </div>
            <div className="form-group">
              <label>
                <input
                  type="checkbox"
                  checked={exp.current || false}
                  onChange={(e) => handleArrayChange('workExperience', index, 'current', e.target.checked)}
                />
                Currently working here
              </label>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                value={exp.description || ''}
                onChange={(e) => handleArrayChange('workExperience', index, 'description', e.target.value)}
                rows="3"
              />
            </div>
            <button
              type="button"
              className="remove-btn"
              onClick={() => removeArrayItem('workExperience', index)}
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          className="add-btn"
          onClick={() => addArrayItem('workExperience', {
            company: '',
            position: '',
            startDate: '',
            endDate: '',
            current: false,
            description: '',
            location: ''
          })}
        >
          Add Work Experience
        </button>
      </div>

      <div className="form-section">
        <h4>Education</h4>
        {formData.education.map((edu, index) => (
          <div key={index} className="array-item">
            <div className="form-grid">
              <div className="form-group">
                <label>Institution</label>
                <input
                  type="text"
                  value={edu.institution || ''}
                  onChange={(e) => handleArrayChange('education', index, 'institution', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Degree</label>
                <input
                  type="text"
                  value={edu.degree || ''}
                  onChange={(e) => handleArrayChange('education', index, 'degree', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Field of Study</label>
                <input
                  type="text"
                  value={edu.fieldOfStudy || ''}
                  onChange={(e) => handleArrayChange('education', index, 'fieldOfStudy', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Start Year</label>
                <input
                  type="number"
                  value={edu.startYear || ''}
                  onChange={(e) => handleArrayChange('education', index, 'startYear', parseInt(e.target.value))}
                />
              </div>
              <div className="form-group">
                <label>End Year</label>
                <input
                  type="number"
                  value={edu.endYear || ''}
                  onChange={(e) => handleArrayChange('education', index, 'endYear', parseInt(e.target.value))}
                  disabled={edu.current}
                />
              </div>
            </div>
            <div className="form-group">
              <label>
                <input
                  type="checkbox"
                  checked={edu.current || false}
                  onChange={(e) => handleArrayChange('education', index, 'current', e.target.checked)}
                />
                Currently studying
              </label>
            </div>
            <button
              type="button"
              className="remove-btn"
              onClick={() => removeArrayItem('education', index)}
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          className="add-btn"
          onClick={() => addArrayItem('education', {
            institution: '',
            degree: '',
            fieldOfStudy: '',
            startYear: '',
            endYear: '',
            current: false,
            description: ''
          })}
        >
          Add Education
        </button>
      </div>
    </div>
  );

  const renderPortfolio = () => (
    <div className="tab-content">
      <h3>Portfolio & Links</h3>
      <div className="form-grid">
        <div className="form-group">
          <label>LinkedIn Profile</label>
          <input
            type="url"
            name="portfolio.linkedin"
            value={formData.portfolio.linkedin}
            onChange={handleChange}
            placeholder="https://linkedin.com/in/yourprofile"
          />
        </div>
        <div className="form-group">
          <label>GitHub Profile</label>
          <input
            type="url"
            name="portfolio.github"
            value={formData.portfolio.github}
            onChange={handleChange}
            placeholder="https://github.com/yourusername"
          />
        </div>
        <div className="form-group">
          <label>Personal Website</label>
          <input
            type="url"
            name="portfolio.website"
            value={formData.portfolio.website}
            onChange={handleChange}
            placeholder="https://yourwebsite.com"
          />
        </div>
        <div className="form-group">
          <label>Portfolio URL</label>
          <input
            type="url"
            name="portfolio.portfolio"
            value={formData.portfolio.portfolio}
            onChange={handleChange}
            placeholder="https://yourportfolio.com"
          />
        </div>
      </div>
    </div>
  );

  const renderFiles = () => (
    <div className="tab-content">
      <h3>Documents & Media</h3>
      
      <div className="file-section">
        <h4>Profile Picture</h4>
        <div className="file-upload-area">
          <div className="upload-icon">📷</div>
          <input
            type="file"
            accept="image/*"
            id="profile-picture"
            onChange={(e) => {
              const file = e.target.files[0];
              if (file) {
                setProfilePicture(file);
                handleFileUpload(file, 'profilePicture');
              }
            }}
            style={{ display: 'none' }}
          />
          <label htmlFor="profile-picture" className="upload-button">
            Choose Profile Picture
          </label>
          <small>JPG, PNG, GIF (max 5MB)</small>
        </div>
      </div>

      <div className="file-section">
        <h4>Resume/CV Upload</h4>
        <div className="resume-upload-section">
          <div className="file-upload-area">
            <div className="upload-icon">📄</div>
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              id="resume-upload"
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) {
                  setResume(file);
                  handleFileUpload(file, 'resume');
                }
              }}
              style={{ display: 'none' }}
            />
            <label htmlFor="resume-upload" className="upload-button">
              Upload Resume/CV
            </label>
            <small>PDF, DOC, DOCX (max 10MB)</small>
          </div>
          
          {user?.resume && (
            <div className="current-resume">
              <div className="resume-info">
                <span className="file-icon">📎</span>
                <div className="file-details">
                  <span className="file-name">{user.resume.originalName}</span>
                  <small>Uploaded on {new Date(user.resume.uploadDate).toLocaleDateString()}</small>
                </div>
              </div>
              <button 
                type="button" 
                className="view-resume-btn"
                onClick={() => window.open(`http://localhost:5000${user.resume.path}`, '_blank')}
              >
                View Resume
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="file-section">
        <h4>Additional Documents (Optional)</h4>
        <div className="additional-docs">
          <div className="form-group">
            <label>Portfolio URL</label>
            <input
              type="url"
              name="portfolioUrl"
              value={formData.portfolioUrl || ''}
              onChange={handleChange}
              placeholder="https://your-portfolio.com"
            />
          </div>
          <div className="form-group">
            <label>Cover Letter (Text)</label>
            <textarea
              name="coverLetter"
              value={formData.coverLetter || ''}
              onChange={handleChange}
              rows="6"
              placeholder="Write a brief cover letter that can be used for job applications..."
              maxLength="1000"
            />
            <small>{(formData.coverLetter || '').length}/1000 characters</small>
          </div>
        </div>
      </div>
    </div>
  );

  if (!user) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="profile-page">
      <div className="container">
        <div className="profile-header">
          <h1>Edit Profile</h1>
          <p>Keep your profile up to date to attract the best opportunities</p>
        </div>

        {message.text && (
          <div className={`message ${message.type}`}>
            {message.text}
          </div>
        )}

        <div className="profile-container">
          <div className="profile-tabs">
            <button
              className={`tab-button ${activeTab === 'personal' ? 'active' : ''}`}
              onClick={() => setActiveTab('personal')}
            >
              Personal Info
            </button>
            <button
              className={`tab-button ${activeTab === 'professional' ? 'active' : ''}`}
              onClick={() => setActiveTab('professional')}
            >
              Professional
            </button>
            <button
              className={`tab-button ${activeTab === 'portfolio' ? 'active' : ''}`}
              onClick={() => setActiveTab('portfolio')}
            >
              Portfolio
            </button>
            <button
              className={`tab-button ${activeTab === 'files' ? 'active' : ''}`}
              onClick={() => setActiveTab('files')}
            >
              Files
            </button>
          </div>

          <form onSubmit={handleSubmit} className="profile-form">
            {activeTab === 'personal' && renderPersonalInfo()}
            {activeTab === 'professional' && renderProfessionalInfo()}
            {activeTab === 'portfolio' && renderPortfolio()}
            {activeTab === 'files' && renderFiles()}

            <div className="form-actions">
              <button type="submit" className="save-btn" disabled={loading}>
                {loading ? (
                  <>
                    <div className="loading-spinner"></div>
                    Saving...
                  </>
                ) : (
                  'Save Changes'
                )}
              </button>
              <button 
                type="button" 
                className="cancel-btn"
                onClick={() => navigate(-1)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
