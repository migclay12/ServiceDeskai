const express = require('express');
const Report = require('../models/Report');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../config/multer');
const imageAnalysis = require('../services/imageAnalysis');
const nodemailer = require('nodemailer');
const path = require('path');

const router = express.Router();

// Email transporter (configure with your email service)
const getEmailTransporter = () => {
  if (process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    return nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT || 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }
  return null;
};

// @route   POST /api/reports
// @desc    Create a new report
// @access  Private
router.post('/', protect, upload.array('media', 10), async (req, res) => {
  try {
    const { title, description, office, workstation, geolocation, tags } = req.body;
    
    if (!title || !description || !office) {
      return res.status(400).json({ message: 'Title, description, and office are required' });
    }

    // Validate office exists
    const Office = require('../models/Office');
    const officeExists = await Office.findById(office);
    if (!officeExists) {
      return res.status(400).json({ message: 'Invalid office selected' });
    }

    // Use office geolocation if no geolocation provided
    let geoData = null;
    if (geolocation) {
      geoData = typeof geolocation === 'string' ? JSON.parse(geolocation) : geolocation;
    } else {
      // Use office geolocation as fallback
      geoData = officeExists.geolocation;
    }

    // Process uploaded files
    const mediaFiles = req.files ? req.files.map(file => ({
      type: file.mimetype.startsWith('image/') ? 'image' : 'video',
      url: `/uploads/${file.filename}`,
      filename: file.filename,
    })) : [];

    // Analyze first image if available
    let aiAnalysis = null;
    const firstImage = req.files?.find(file => file.mimetype.startsWith('image/'));
    if (firstImage) {
      try {
        const analysis = await imageAnalysis.analyzeImage(
          path.join(__dirname, '../uploads', firstImage.filename)
        );
        aiAnalysis = analysis;
      } catch (error) {
        console.error('Image analysis error:', error);
        // Continue without AI analysis
      }
    }

    // Parse tags - handle undefined or empty strings
    let tagsArray = [];
    if (tags) {
      try {
        tagsArray = typeof tags === 'string' ? JSON.parse(tags) : tags;
        if (!Array.isArray(tagsArray)) {
          tagsArray = [];
        }
      } catch (error) {
        console.error('Error parsing tags:', error);
        tagsArray = [];
      }
    }

    const report = await Report.create({
      userId: req.user._id,
      title,
      description: aiAnalysis?.description || description,
      office: office,
      workstation: workstation || '',
      geolocation: {
        latitude: geoData.latitude,
        longitude: geoData.longitude,
      },
      media: mediaFiles,
      tags: aiAnalysis?.suggestedTags || tagsArray,
      aiAnalysis: aiAnalysis || null,
    });

    const populatedReport = await Report.findById(report._id)
      .populate('userId', 'email personalData')
      .populate('office')
      .populate('assignedTo', 'email personalData');

    console.log(`[POST /api/reports] Created report ${report._id} for user ${req.user._id}`);
    res.status(201).json({ report: populatedReport });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @route   GET /api/reports
// @desc    Get all reports (filtered by role)
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { status, assigned } = req.query;
    let query = {};

    // Standard users only see their own reports
    if (req.user.role === 'standard') {
      query.userId = req.user._id;
    }

    // Service desk users see assigned reports or unassigned reports
    if (req.user.role === 'serviceDesk' || req.user.role === 'admin') {
      if (assigned === 'true') {
        query.assignedTo = req.user._id;
      } else if (assigned === 'false') {
        query.assignedTo = null;
      }
    }

    // Filter by status
    if (status) {
      query.status = status;
    }

    const reports = await Report.find(query)
      .populate('userId', 'email personalData')
      .populate('office')
      .populate('assignedTo', 'email personalData')
      .sort({ createdAt: -1 });

    console.log(`[GET /api/reports] User: ${req.user.role} (${req.user._id}), Query:`, JSON.stringify(query), `Found ${reports.length} reports`);
    res.json({ reports });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/reports/:id
// @desc    Get a specific report
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate('userId', 'email personalData')
      .populate('office')
      .populate('assignedTo', 'email personalData');

    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    // Standard users can only see their own reports
    if (req.user.role === 'standard' && report.userId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json({ report });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/reports/:id/status
// @desc    Update report status (Service Desk only)
// @access  Private (Service Desk, Admin)
router.put('/:id/status', protect, authorize('serviceDesk', 'admin'), async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['open', 'assigned', 'in-progress', 'closed'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    report.status = status;
    if (status === 'assigned' || status === 'in-progress') {
      report.assignedTo = req.user._id;
    }

    await report.save();

    const populatedReport = await Report.findById(report._id)
      .populate('userId', 'email personalData')
      .populate('office')
      .populate('assignedTo', 'email personalData');

    res.json({ report: populatedReport });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @route   PUT /api/reports/:id/assign
// @desc    Assign report to service desk user
// @access  Private (Service Desk, Admin)
router.put('/:id/assign', protect, authorize('serviceDesk', 'admin'), async (req, res) => {
  try {
    const { assignedTo } = req.body;

    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    if (assignedTo) {
      const user = await User.findById(assignedTo);
      if (!user || (user.role !== 'serviceDesk' && user.role !== 'admin')) {
        return res.status(400).json({ message: 'Invalid user for assignment' });
      }
      report.assignedTo = assignedTo;
      report.status = 'assigned';
    } else {
      report.assignedTo = null;
      report.status = 'open';
    }

    await report.save();

    const populatedReport = await Report.findById(report._id)
      .populate('userId', 'email personalData')
      .populate('office')
      .populate('assignedTo', 'email personalData');

    res.json({ report: populatedReport });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @route   POST /api/reports/:id/share
// @desc    Share report via email
// @access  Private
router.post('/:id/share', protect, async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const report = await Report.findById(req.params.id)
      .populate('userId', 'email personalData')
      .populate('office')
      .populate('assignedTo', 'email personalData');

    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    // Standard users can only share their own reports
    if (req.user.role === 'standard' && report.userId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const transporter = getEmailTransporter();
    if (!transporter) {
      return res.status(500).json({ message: 'Email service not configured' });
    }

    const reportUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reports/${report._id}`;
    
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: `ServiceDeskai Report: ${report.title}`,
      html: `
        <h2>Report Details</h2>
        <p><strong>Title:</strong> ${report.title}</p>
        <p><strong>Description:</strong> ${report.description}</p>
        <p><strong>Status:</strong> ${report.status}</p>
        <p><strong>Created:</strong> ${new Date(report.createdAt).toLocaleString()}</p>
        <p><strong>Location:</strong> ${report.geolocation.latitude}, ${report.geolocation.longitude}</p>
        ${report.office ? `<p><strong>Office:</strong> ${report.office.name}</p>` : ''}
        <p><a href="${reportUrl}">View Report</a></p>
      `,
    };

    await transporter.sendMail(mailOptions);

    res.json({ message: 'Report shared successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

