const express = require('express');
const Office = require('../models/Office');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/offices
// @desc    Get all offices (public for authenticated users)
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const offices = await Office.find().sort({ name: 1 });
    res.json({ offices });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

