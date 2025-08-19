
const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  department: {
    type: String,
    trim: true
  },
  location: {
    type: String,
    required: true,
    trim: true
  },
  employmentType: {
    type: String,
    required: true,
    enum: ['full-time', 'part-time', 'contract', 'freelance', 'internship']
  },
  workArrangement: {
    type: String,
    enum: ['onsite', 'remote', 'hybrid'],
    default: 'onsite'
  },
  salaryMin: Number,
  salaryMax: Number,
  currency: {
    type: String,
    default: 'USD'
  },
  description: {
    type: String,
    required: true
  },
  responsibilities: [String],
  requirements: [String],
  preferredQualifications: [String],
  benefits: [String],
  applicationDeadline: {
    type: Date,
    required: true
  },
  startDate: Date,
  category: {
    type: String,
    required: true,
    enum: ['Technology', 'Healthcare', 'Finance', 'Education', 'Transportation', 'Retail', 'Manufacturing', 'Hospitality', 'Construction', 'Government', 'Other']
  },
  experienceLevel: {
    type: String,
    enum: ['entry-level', 'junior', 'mid-level', 'senior', 'executive']
  },
  educationLevel: {
    type: String,
    enum: ['high-school', 'certificate', 'associates', 'bachelors', 'masters', 'doctorate']
  },
  employer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  companyName: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['draft', 'active', 'paused', 'closed', 'archived'],
    default: 'active'
  },
  applications: [{
    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    appliedAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['applied', 'shortlisted', 'interviewed', 'rejected', 'hired'],
      default: 'applied'
    },
    coverLetter: String,
    resume: String,
    interviewDate: Date,
    interviewNotes: String,
    rejectionReason: String
  }],
  screeningQuestions: [{
    question: String,
    required: Boolean,
    type: {
      type: String,
      enum: ['text', 'multiple-choice', 'yes-no'],
      default: 'text'
    },
    options: [String]
  }],
  views: {
    type: Number,
    default: 0
  },
  featured: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for better search performance
jobSchema.index({ title: 'text', description: 'text', category: 1 });
jobSchema.index({ employer: 1, status: 1 });
jobSchema.index({ category: 1, employmentType: 1, location: 1 });

module.exports = mongoose.model('Job', jobSchema);
