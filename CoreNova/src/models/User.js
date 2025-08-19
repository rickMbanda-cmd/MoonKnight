
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    required: true,
    enum: ['candidate', 'employer', 'admin'],
    default: 'candidate'
  },
  companyName: {
    type: String,
    required: function() { return this.role === 'employer'; },
    trim: true
  },
  profilePicture: {
    type: String,
    default: ''
  },
  phone: {
    type: String,
    default: ''
  },
  location: {
    type: String,
    default: ''
  },
  skills: [{
    type: String,
    trim: true
  }],
  experience: {
    type: String,
    default: ''
  },
  educationLevel: {
    type: String,
    enum: ['high-school', 'certificate', 'associates', 'bachelors', 'masters', 'doctorate', 'other', ''],
    default: ''
  },
  experienceLevel: {
    type: String,
    enum: ['entry-level', 'junior', 'mid-level', 'senior', 'expert', ''],
    default: ''
  },
  currentIndustry: {
    type: String,
    enum: ['technology', 'healthcare', 'finance', 'education', 'transportation', 'retail', 'manufacturing', 'hospitality', 'construction', 'government', 'non-profit', 'other', ''],
    default: ''
  },
  employmentStatus: {
    type: String,
    enum: ['employed', 'unemployed', 'student', 'freelancer', 'retired', ''],
    default: ''
  },
  professionalSummary: {
    type: String,
    default: '',
    maxlength: 800
  },
  coreSkills: {
    type: String,
    default: ''
  },
  technicalSkills: {
    type: String,
    default: ''
  },
  softSkills: {
    type: String,
    default: ''
  },
  portfolioUrl: {
    type: String,
    default: ''
  },
  coverLetter: {
    type: String,
    default: '',
    maxlength: 1000
  },
  education: [{
    institution: String,
    degree: String,
    fieldOfStudy: String,
    startYear: Number,
    endYear: Number,
    current: Boolean,
    description: String
  }],
  workExperience: [{
    company: String,
    position: String,
    startDate: Date,
    endDate: Date,
    current: Boolean,
    description: String,
    location: String
  }],
  portfolio: {
    linkedin: {
      type: String,
      default: ''
    },
    github: {
      type: String,
      default: ''
    },
    website: {
      type: String,
      default: ''
    },
    portfolio: {
      type: String,
      default: ''
    }
  },
  resume: {
    filename: String,
    originalName: String,
    path: String,
    uploadDate: Date,
    parsed: {
      text: String,
      skills: [String],
      experience: [String],
      education: [String]
    }
  },
  bio: {
    type: String,
    default: '',
    maxlength: 500
  },
  dateOfBirth: Date,
  gender: {
    type: String,
    enum: ['male', 'female', 'other', ''],
    default: ''
  },
  nationality: {
    type: String,
    default: ''
  },
  languages: [{
    language: String,
    proficiency: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'native']
    }
  }],
  certifications: [{
    name: String,
    issuer: String,
    issueDate: Date,
    expiryDate: Date,
    credentialId: String,
    url: String
  }],
  preferences: {
    jobType: {
      type: String,
      enum: ['full-time', 'part-time', 'contract', 'freelance', 'internship'],
      default: 'full-time'
    },
    workLocation: {
      type: String,
      enum: ['remote', 'onsite', 'hybrid'],
      default: 'hybrid'
    },
    salaryExpectation: {
      min: Number,
      max: Number,
      currency: {
        type: String,
        default: 'USD'
      }
    },
    availableFrom: Date
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for faster email lookups


module.exports = mongoose.model('User', userSchema);
