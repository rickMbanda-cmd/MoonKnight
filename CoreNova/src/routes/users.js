const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const User = require('../models/User');
const auth = require('../middleware/auth');
const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'profilePicture') {
      if (file.mimetype.startsWith('image/')) {
        cb(null, true);
      } else {
        cb(new Error('Only image files are allowed for profile pictures'));
      }
    } else if (file.fieldname === 'resume') {
      const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ];
      if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error('Only PDF, DOC, and DOCX files are allowed for resumes'));
      }
    } else {
      cb(new Error('Unknown file field'));
    }
  }
});

// GET /api/users/profile - Get user profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// PUT /api/users/profile - Update user profile
router.put('/profile', auth, async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      phone,
      location,
      bio,
      dateOfBirth,
      gender,
      nationality,
      skills,
      portfolio,
      education,
      workExperience,
      languages,
      certifications,
      preferences
    } = req.body;

    const updateData = {
      firstName,
      lastName,
      phone,
      location,
      bio,
      dateOfBirth,
      gender,
      nationality,
      skills,
      portfolio,
      education,
      workExperience,
      languages,
      certifications,
      preferences
    };

    // Remove undefined fields
    Object.keys(updateData).forEach(key => {
      if (updateData[key] === undefined) {
        delete updateData[key];
      }
    });

    const user = await User.findByIdAndUpdate(
      req.user.userId,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'Profile updated successfully',
      user
    });

  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// POST /api/users/upload/:fileType - Upload files (profile picture or resume)
router.post('/upload/:fileType', auth, (req, res) => {
  const { fileType } = req.params;
  
  if (!['profilePicture', 'resume'].includes(fileType)) {
    return res.status(400).json({ message: 'Invalid file type' });
  }

  upload.single(fileType)(req, res, async (err) => {
    if (err) {
      console.error('Multer error:', err);
      return res.status(400).json({ message: err.message });
    }

    try {
      if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
      }

      const filePath = `/uploads/${req.file.filename}`;
      let updateData = {};
      let responseData = {};

      if (fileType === 'profilePicture') {
        updateData.profilePicture = filePath;
        responseData = {
          message: 'Profile picture uploaded successfully',
          profilePicture: filePath
        };
      } else if (fileType === 'resume') {
        const resumeData = {
          filename: req.file.filename,
          originalName: req.file.originalname,
          path: filePath,
          uploadDate: new Date(),
          parsed: {
            text: '',
            skills: [],
            experience: [],
            education: []
          }
        };
        updateData.resume = resumeData;
        responseData = {
          message: 'Resume uploaded successfully',
          resume: resumeData
        };
      }

      const user = await User.findByIdAndUpdate(
        req.user.userId,
        updateData,
        { new: true }
      ).select('-password');

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      res.json({
        ...responseData,
        user
      });

    } catch (error) {
      console.error(`${fileType} upload error:`, error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  });
});

module.exports = router;