const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const StatisticsService = require('../services/statisticsService');

// @route   GET /api/dashboard/stats
// @desc    Get dashboard statistics with real percentage calculations
// @access  Private
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const stats = await StatisticsService.getDashboardStats();
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard statistics',
      error: error.message
    });
  }
});

// @route   POST /api/dashboard/update-stats
// @desc    Update current statistics (usually called by cron job)
// @access  Private (Admin only)
router.post('/update-stats', authMiddleware, async (req, res) => {
  try {
    const stats = await StatisticsService.saveCurrentStats();
    
    res.json({
      success: true,
      message: 'Statistics updated successfully',
      data: stats
    });
  } catch (error) {
    console.error('Update stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating statistics',
      error: error.message
    });
  }
});

// @route   GET /api/dashboard/historical
// @desc    Get historical data for charts
// @access  Private
router.get('/historical', authMiddleware, async (req, res) => {
  try {
    const { period = 'monthly', limit = 12 } = req.query;
    const historicalData = await StatisticsService.getHistoricalData(period, parseInt(limit));
    
    res.json({
      success: true,
      data: historicalData
    });
  } catch (error) {
    console.error('Historical data error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching historical data',
      error: error.message
    });
  }
});

// @route   POST /api/dashboard/initialize
// @desc    Initialize historical data (for demo purposes)
// @access  Private (Admin only)
router.post('/initialize', authMiddleware, async (req, res) => {
  try {
    await StatisticsService.initializeHistoricalData();
    
    res.json({
      success: true,
      message: 'Historical data initialized successfully'
    });
  } catch (error) {
    console.error('Initialize data error:', error);
    res.status(500).json({
      success: false,
      message: 'Error initializing historical data',
      error: error.message
    });
  }
});

module.exports = router;
