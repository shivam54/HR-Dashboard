const express = require('express');
const jwt = require('jsonwebtoken');
const Employee = require('../models/Employee');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/auth/register
// @desc    Register a new employee
// @access  Public (in real app, this should be admin only)
router.post('/register', async (req, res) => {
  try {
    const {
      employeeId,
      firstName,
      lastName,
      email,
      password,
      position,
      department,
      baseSalary,
      role = 'employee'
    } = req.body;

    // Check if employee already exists
    const existingEmployee = await Employee.findOne({
      $or: [
        { employeeId },
        { 'personalInfo.email': email }
      ]
    });

    if (existingEmployee) {
      return res.status(400).json({
        message: 'Employee with this ID or email already exists'
      });
    }

    // Create new employee
    const employee = new Employee({
      employeeId,
      personalInfo: {
        firstName,
        lastName,
        email
      },
      employmentInfo: {
        position,
        department,
        hireDate: new Date()
      },
      compensation: {
        baseSalary
      },
      credentials: {
        password,
        role
      }
    });

    await employee.save();

    // Generate JWT token
    const token = jwt.sign(
      { id: employee._id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );

    res.status(201).json({
      success: true,
      token,
      employee: {
        id: employee._id,
        employeeId: employee.employeeId,
        name: employee.fullName,
        email: employee.personalInfo.email,
        role: employee.credentials.role
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      message: 'Server error during registration',
      error: error.message
    });
  }
});

// @route   POST /api/auth/login
// @desc    Login employee
// @access  Public
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find employee by email
    const employee = await Employee.findOne({
      'personalInfo.email': email.toLowerCase()
    });

    if (!employee) {
      return res.status(401).json({
        message: 'Invalid credentials'
      });
    }

    // Check if account is active
    if (!employee.credentials.isActive) {
      return res.status(401).json({
        message: 'Account is deactivated'
      });
    }

    // Check password
    const isMatch = await employee.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        message: 'Invalid credentials'
      });
    }

    // Update last login
    employee.credentials.lastLogin = new Date();
    await employee.save();

    // Generate JWT token
    const token = jwt.sign(
      { id: employee._id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );

    res.json({
      success: true,
      token,
      employee: {
        id: employee._id,
        employeeId: employee.employeeId,
        name: employee.fullName,
        email: employee.personalInfo.email,
        role: employee.credentials.role,
        permissions: employee.credentials.permissions
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      message: 'Server error during login',
      error: error.message
    });
  }
});

// @route   GET /api/auth/me
// @desc    Get current employee
// @access  Private
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const employee = await Employee.findById(req.user._id)
      .select('-credentials.password')
      .populate('employmentInfo.manager', 'employeeId personalInfo.firstName personalInfo.lastName');

    res.json({
      success: true,
      employee
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   PUT /api/auth/me
// @desc    Update current employee profile
// @access  Private
router.put('/me', authMiddleware, async (req, res) => {
  try {
    const updates = req.body;
    const allowedUpdates = [
      'personalInfo.phone',
      'personalInfo.address',
      'personalInfo.address',
      'personalInfo.emergencyContact'
    ];

    // Filter allowed updates
    const filteredUpdates = {};
    Object.keys(updates).forEach(key => {
      if (allowedUpdates.includes(key)) {
        filteredUpdates[key] = updates[key];
      }
    });

    const employee = await Employee.findByIdAndUpdate(
      req.user._id,
      { $set: filteredUpdates },
      { new: true, runValidators: true }
    ).select('-credentials.password');

    res.json({
      success: true,
      employee
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   POST /api/auth/change-password
// @desc    Change employee password
// @access  Private
router.post('/change-password', authMiddleware, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const employee = await Employee.findById(req.user._id);
    
    // Verify current password
    const isMatch = await employee.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        message: 'Current password is incorrect'
      });
    }

    // Update password
    employee.credentials.password = newPassword;
    await employee.save();

    res.json({
      success: true,
      message: 'Password updated successfully'
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

module.exports = router;
