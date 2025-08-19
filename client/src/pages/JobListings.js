
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import jobService from '../services/jobService';
import './JobListings.css';

const JobListings = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([
    {
      id: 1,
      title: 'Senior React Developer',
      company: 'TechCorp Solutions',
      location: 'San Francisco, CA',
      type: 'Full-time',
      salary: '$120,000 - $150,000',
      description: 'Join our innovative team building cutting-edge web applications with React, Node.js, and modern technologies.',
      requirements: ['5+ years React experience', 'Node.js knowledge', 'Team collaboration skills'],
      category: 'Technology',
      deadline: '2024-02-15'
    },
    {
      id: 2,
      title: 'Registered Nurse - ICU',
      company: 'City General Hospital',
      location: 'New York, NY',
      type: 'Full-time',
      salary: '$75,000 - $95,000',
      description: 'Provide critical care nursing services in our state-of-the-art ICU facility.',
      requirements: ['RN License', 'ICU experience preferred', 'BLS/ACLS certification'],
      category: 'Healthcare',
      deadline: '2024-02-20'
    },
    {
      id: 3,
      title: 'Financial Analyst',
      company: 'Investment Partners LLC',
      location: 'Chicago, IL',
      type: 'Full-time',
      salary: '$80,000 - $110,000',
      description: 'Analyze financial data and prepare reports for investment decision-making.',
      requirements: ['Finance degree', 'Excel proficiency', 'Analytical mindset'],
      category: 'Finance',
      deadline: '2024-02-25'
    },
    {
      id: 4,
      title: 'Elementary School Teacher',
      company: 'Sunshine Elementary',
      location: 'Austin, TX',
      type: 'Full-time',
      salary: '$45,000 - $65,000',
      description: 'Teach and inspire 3rd grade students in a supportive learning environment.',
      requirements: ['Teaching license', 'Elementary education degree', 'Patience and creativity'],
      category: 'Education',
      deadline: '2024-03-01'
    },
    {
      id: 5,
      title: 'Delivery Driver',
      company: 'QuickDelivery Services',
      location: 'Miami, FL',
      type: 'Part-time',
      salary: '$18 - $25/hour + tips',
      description: 'Deliver packages and food orders efficiently across the Miami metro area.',
      requirements: ['Valid driver\'s license', 'Clean driving record', 'Own vehicle preferred'],
      category: 'Transportation',
      deadline: '2024-02-28'
    },
    {
      id: 6,
      title: 'Sales Associate',
      company: 'Fashion Forward Retail',
      location: 'Los Angeles, CA',
      type: 'Full-time',
      salary: '$35,000 - $45,000 + commission',
      description: 'Provide excellent customer service and drive sales in our flagship store.',
      requirements: ['Customer service experience', 'Sales skills', 'Fashion knowledge helpful'],
      category: 'Retail',
      deadline: '2024-02-18'
    },
    {
      id: 7,
      title: 'Machine Operator',
      company: 'Precision Manufacturing',
      location: 'Detroit, MI',
      type: 'Full-time',
      salary: '$22 - $28/hour',
      description: 'Operate and maintain manufacturing equipment in a fast-paced production environment.',
      requirements: ['High school diploma', 'Mechanical aptitude', 'Safety-focused mindset'],
      category: 'Manufacturing',
      deadline: '2024-02-22'
    },
    {
      id: 8,
      title: 'Hotel Front Desk Agent',
      company: 'Grand Plaza Hotel',
      location: 'Las Vegas, NV',
      type: 'Full-time',
      salary: '$16 - $20/hour',
      description: 'Provide exceptional guest services and manage hotel check-ins/check-outs.',
      requirements: ['Customer service skills', 'Computer proficiency', 'Multilingual preferred'],
      category: 'Hospitality',
      deadline: '2024-02-24'
    },
    {
      id: 9,
      title: 'Construction Foreman',
      company: 'BuildRight Construction',
      location: 'Denver, CO',
      type: 'Full-time',
      salary: '$65,000 - $85,000',
      description: 'Lead construction crews and oversee project execution from start to finish.',
      requirements: ['Construction experience', 'Leadership skills', 'Safety certifications'],
      category: 'Construction',
      deadline: '2024-03-05'
    },
    {
      id: 10,
      title: 'Administrative Assistant',
      company: 'City Hall',
      location: 'Phoenix, AZ',
      type: 'Full-time',
      salary: '$38,000 - $48,000',
      description: 'Provide administrative support to city government departments.',
      requirements: ['Office software proficiency', 'Communication skills', 'Attention to detail'],
      category: 'Government',
      deadline: '2024-02-29'
    }
  ]);

  const [filteredJobs, setFilteredJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: '',
    type: '',
    location: '',
    search: ''
  });

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        const response = await jobService.getAllJobs();
        setJobs(response.jobs || []);
        setFilteredJobs(response.jobs || []);
      } catch (error) {
        console.error('Error fetching jobs:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchJobs();
  }, []);

  useEffect(() => {
    let filtered = jobs;

    if (filters.category) {
      filtered = filtered.filter(job => job.category === filters.category);
    }

    if (filters.type) {
      filtered = filtered.filter(job => job.type === filters.type);
    }

    if (filters.location) {
      filtered = filtered.filter(job => 
        job.location.toLowerCase().includes(filters.location.toLowerCase())
      );
    }

    if (filters.search) {
      filtered = filtered.filter(job =>
        job.title.toLowerCase().includes(filters.search.toLowerCase()) ||
        job.company.toLowerCase().includes(filters.search.toLowerCase()) ||
        job.description.toLowerCase().includes(filters.search.toLowerCase())
      );
    }

    setFilteredJobs(filtered);
  }, [filters, jobs]);

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      category: '',
      type: '',
      location: '',
      search: ''
    });
  };

  const handleApply = async (jobId) => {
    const user = authService.getUser();
    if (!user) {
      navigate('/login');
      return;
    }
    
    try {
      await jobService.applyToJob(jobId, {});
      alert('Application submitted successfully!');
    } catch (error) {
      alert(error.message || 'Failed to submit application');
    }
  };

  const categories = [...new Set(jobs.map(job => job.category))];
  const types = [...new Set(jobs.map(job => job.employmentType))];

  return (
    <div className="job-listings-page">
      <div className="container">
        <div className="page-header">
          <h1>Find Your Perfect Job</h1>
          <p>Discover opportunities across all industries and career levels</p>
        </div>

        <div className="filters-section">
          <div className="filters-grid">
            <div className="filter-group">
              <input
                type="text"
                placeholder="Search jobs, companies..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="search-input"
              />
            </div>
            <div className="filter-group">
              <select
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="filter-select"
              >
                <option value="">All Categories</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
            <div className="filter-group">
              <select
                value={filters.type}
                onChange={(e) => handleFilterChange('type', e.target.value)}
                className="filter-select"
              >
                <option value="">All Types</option>
                {types.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div className="filter-group">
              <input
                type="text"
                placeholder="Location"
                value={filters.location}
                onChange={(e) => handleFilterChange('location', e.target.value)}
                className="location-input"
              />
            </div>
            <button onClick={clearFilters} className="clear-filters-btn">
              Clear Filters
            </button>
          </div>
          <div className="results-count">
            Showing {filteredJobs.length} of {jobs.length} jobs
          </div>
        </div>

        <div className="jobs-grid">
          {filteredJobs.map(job => (
            <div key={job.id} className="job-card">
              <div className="job-header">
                <div>
                  <h3>{job.title}</h3>
                  <p className="company">{job.companyName || (job.employer && `${job.employer.firstName} ${job.employer.lastName}`)}</p>
                </div>
                <div className="job-type-badge">{job.employmentType}</div>
              </div>
              
              <div className="job-details">
                <div className="detail-item">
                  <span className="icon">📍</span>
                  <span>{job.location}</span>
                </div>
                <div className="detail-item">
                  <span className="icon">💰</span>
                  <span>
                    {job.salaryMin && job.salaryMax 
                      ? `${job.currency} ${job.salaryMin.toLocaleString()} - ${job.salaryMax.toLocaleString()}`
                      : 'Salary not specified'
                    }
                  </span>
                </div>
                <div className="detail-item">
                  <span className="icon">🏢</span>
                  <span>{job.category}</span>
                </div>
                <div className="detail-item">
                  <span className="icon">📅</span>
                  <span>Apply by: {new Date(job.applicationDeadline).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="job-description">
                <p>{job.description}</p>
              </div>

              {job.requirements && job.requirements.length > 0 && (
                <div className="job-requirements">
                  <h4>Requirements:</h4>
                  <ul>
                    {job.requirements.slice(0, 3).map((req, index) => (
                      <li key={index}>{req}</li>
                    ))}
                    {job.requirements.length > 3 && <li>+ {job.requirements.length - 3} more</li>}
                  </ul>
                </div>
              )}

              <div className="job-actions">
                <button 
                  className="apply-btn"
                  onClick={() => handleApply(job.id)}
                >
                  Apply Now
                </button>
                <button className="save-btn">
                  Save Job
                </button>
              </div>
            </div>
          ))}
        </div>

        {loading && (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Loading jobs...</p>
          </div>
        )}

        {!loading && filteredJobs.length === 0 && (
          <div className="no-results">
            <h3>No jobs found</h3>
            <p>Try adjusting your search criteria or clearing filters</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default JobListings;
