
const express = require('express');
const Job = require('../models/Job');
const User = require('../models/User');
const auth = require('../middleware/auth');
const employerAuth = require('../middleware/employerAuth');

const router = express.Router();

// Get all jobs (public)
router.get('/', async (req, res) => {
  try {
    const { category, type, location, search, page = 1, limit = 10 } = req.query;
    
    let query = { status: 'active', applicationDeadline: { $gte: new Date() } };
    
    if (category) query.category = category;
    if (type) query.employmentType = type;
    if (location) query.location = new RegExp(location, 'i');
    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { companyName: new RegExp(search, 'i') }
      ];
    }

    const jobs = await Job.find(query)
      .populate('employer', 'firstName lastName companyName')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Job.countDocuments(query);

    res.json({
      jobs,
      total,
      pages: Math.ceil(total / limit),
      currentPage: parseInt(page)
    });
  } catch (error) {
    console.error('Error fetching jobs:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single job
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('employer', 'firstName lastName companyName email');
    
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Increment views
    job.views += 1;
    await job.save();

    res.json(job);
  } catch (error) {
    console.error('Error fetching job:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create job (employer only)
router.post('/', auth, employerAuth, async (req, res) => {
  try {
    const employer = await User.findById(req.user.userId);
    
    const jobData = {
      ...req.body,
      employer: req.user.userId,
      companyName: employer.companyName
    };

    const job = new Job(jobData);
    await job.save();
    
    res.status(201).json({ message: 'Job created successfully', job });
  } catch (error) {
    console.error('Error creating job:', error);
    res.status(400).json({ message: 'Error creating job', error: error.message });
  }
});

// Get employer's jobs
router.get('/employer/my-jobs', auth, employerAuth, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    let query = { employer: req.user.userId };
    if (status) query.status = status;

    const jobs = await Job.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Job.countDocuments(query);

    res.json({
      jobs,
      total,
      pages: Math.ceil(total / limit),
      currentPage: parseInt(page)
    });
  } catch (error) {
    console.error('Error fetching employer jobs:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update job
router.put('/:id', auth, employerAuth, async (req, res) => {
  try {
    const job = await Job.findOne({ _id: req.params.id, employer: req.user.userId });
    
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    Object.assign(job, req.body);
    await job.save();
    
    res.json({ message: 'Job updated successfully', job });
  } catch (error) {
    console.error('Error updating job:', error);
    res.status(400).json({ message: 'Error updating job', error: error.message });
  }
});

// Clone job
router.post('/:id/clone', auth, employerAuth, async (req, res) => {
  try {
    const originalJob = await Job.findOne({ _id: req.params.id, employer: req.user.userId });
    
    if (!originalJob) {
      return res.status(404).json({ message: 'Job not found' });
    }

    const jobData = originalJob.toObject();
    delete jobData._id;
    delete jobData.createdAt;
    delete jobData.updatedAt;
    delete jobData.applications;
    delete jobData.views;
    
    jobData.title = `${jobData.title} (Copy)`;
    jobData.status = 'draft';
    
    const newJob = new Job(jobData);
    await newJob.save();
    
    res.status(201).json({ message: 'Job cloned successfully', job: newJob });
  } catch (error) {
    console.error('Error cloning job:', error);
    res.status(400).json({ message: 'Error cloning job', error: error.message });
  }
});

// Apply to job
router.post('/:id/apply', auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (job.status !== 'active') {
      return res.status(400).json({ message: 'This job is no longer accepting applications' });
    }

    if (new Date() > job.applicationDeadline) {
      return res.status(400).json({ message: 'Application deadline has passed' });
    }

    // Check if user already applied
    const existingApplication = job.applications.find(
      app => app.applicant.toString() === req.user.userId
    );

    if (existingApplication) {
      return res.status(400).json({ message: 'You have already applied to this job' });
    }

    const application = {
      applicant: req.user.userId,
      coverLetter: req.body.coverLetter || '',
      resume: req.body.resume || ''
    };

    job.applications.push(application);
    await job.save();
    
    res.json({ message: 'Application submitted successfully' });
  } catch (error) {
    console.error('Error applying to job:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get job applications (employer only)
router.get('/:id/applications', auth, employerAuth, async (req, res) => {
  try {
    const job = await Job.findOne({ _id: req.params.id, employer: req.user.userId })
      .populate({
        path: 'applications.applicant',
        select: 'firstName lastName email phone skills experience educationLevel'
      });
    
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    res.json({
      jobTitle: job.title,
      applications: job.applications
    });
  } catch (error) {
    console.error('Error fetching applications:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update application status (employer only)
router.put('/:jobId/applications/:applicationId', auth, employerAuth, async (req, res) => {
  try {
    const { status, interviewDate, interviewNotes, rejectionReason } = req.body;
    
    const job = await Job.findOne({ _id: req.params.jobId, employer: req.user.userId });
    
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    const application = job.applications.id(req.params.applicationId);
    
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    application.status = status;
    if (interviewDate) application.interviewDate = interviewDate;
    if (interviewNotes) application.interviewNotes = interviewNotes;
    if (rejectionReason) application.rejectionReason = rejectionReason;

    await job.save();
    
    res.json({ message: 'Application status updated successfully' });
  } catch (error) {
    console.error('Error updating application status:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update screening questions
router.put('/:id/screening', auth, employerAuth, async (req, res) => {
  try {
    const job = await Job.findOne({ _id: req.params.id, employer: req.user.userId });
    
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    job.screeningQuestions = req.body.questions;
    await job.save();
    
    res.json({ message: 'Screening questions updated successfully' });
  } catch (error) {
    console.error('Error updating screening questions:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
