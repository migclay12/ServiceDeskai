const express = require('express');
const User = require('../models/User');
const Office = require('../models/Office');
const Report = require('../models/Report');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All admin routes require admin role
router.use(protect);
router.use(authorize('admin'));

// @route   POST /api/admin/users
// @desc    Create a new user
// @access  Private (Admin)
router.post('/users', async (req, res) => {
  try {
    const { email, password, role, personalData } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
      email,
      password,
      role: role || 'standard',
      personalData: personalData || {},
    });

    res.status(201).json({
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        personalData: user.personalData,
      },
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @route   GET /api/admin/users
// @desc    Get all users
// @access  Private (Admin)
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password').populate('preferredOffice');
    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/admin/offices
// @desc    Create a new office
// @access  Private (Admin)
router.post('/offices', async (req, res) => {
  try {
    const { name, address, geolocation } = req.body;

    if (!name || !address || !geolocation) {
      return res.status(400).json({ message: 'Name, address, and geolocation are required' });
    }

    const office = await Office.create({
      name,
      address,
      geolocation: {
        latitude: geolocation.latitude,
        longitude: geolocation.longitude,
      },
    });

    res.status(201).json({ office });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @route   GET /api/admin/offices
// @desc    Get all offices
// @access  Private (Admin)
router.get('/offices', async (req, res) => {
  try {
    const offices = await Office.find();
    res.json({ offices });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/admin/reports
// @desc    Get all reports with statistics
// @access  Private (Admin)
router.get('/reports', async (req, res) => {
  try {
    const { status } = req.query;
    const query = status ? { status } : {};

    const reports = await Report.find(query)
      .populate('userId', 'email personalData')
      .populate('office')
      .populate('assignedTo', 'email personalData')
      .sort({ createdAt: -1 });

    // Calculate statistics
    const stats = {
      total: await Report.countDocuments(),
      open: await Report.countDocuments({ status: 'open' }),
      assigned: await Report.countDocuments({ status: 'assigned' }),
      inProgress: await Report.countDocuments({ status: 'in-progress' }),
      closed: await Report.countDocuments({ status: 'closed' }),
    };

    res.json({ reports, stats });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

