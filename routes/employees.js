const express = require('express');
const Employee = require('../models/Employee');
const { requireRole, requirePermission } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/employees
// @desc    Get all employees
// @access  Private (HR/Admin)
router.get('/', requireRole(['admin', 'hr']), async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      department,
      status,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = {};
    
    if (department) {
      query['employmentInfo.department'] = department;
    }
    
    if (status) {
      query['employmentInfo.status'] = status;
    }
    
    if (search) {
      query.$or = [
        { employeeId: { $regex: search, $options: 'i' } },
        { 'personalInfo.firstName': { $regex: search, $options: 'i' } },
        { 'personalInfo.lastName': { $regex: search, $options: 'i' } },
        { 'personalInfo.email': { $regex: search, $options: 'i' } }
      ];
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const employees = await Employee.find(query)
      .select('-credentials.password')
      .populate('employmentInfo.manager', 'employeeId personalInfo.firstName personalInfo.lastName')
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Employee.countDocuments(query);

    res.json({
      success: true,
      employees,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get employees error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   GET /api/employees/departments
// @desc    Get all departments
// @access  Private
router.get('/departments', async (req, res) => {
  try {
    const departments = await Employee.distinct('employmentInfo.department');
    
    res.json({
      success: true,
      departments
    });
  } catch (error) {
    console.error('Get departments error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   GET /api/employees/:id
// @desc    Get employee by ID
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id)
      .select('-credentials.password')
      .populate('employmentInfo.manager', 'employeeId personalInfo.firstName personalInfo.lastName');

    if (!employee) {
      return res.status(404).json({
        message: 'Employee not found'
      });
    }

    // Check if user can view this employee
    if (req.user.credentials.role !== 'admin' && 
        req.user.credentials.role !== 'hr' && 
        req.user._id.toString() !== req.params.id) {
      return res.status(403).json({
        message: 'Access denied'
      });
    }

    res.json({
      success: true,
      employee
    });
  } catch (error) {
    console.error('Get employee error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   POST /api/employees
// @desc    Create new employee
// @access  Private (HR/Admin)
router.post('/', requireRole(['admin', 'hr']), async (req, res) => {
  try {
    const employeeData = req.body;
    
    // Check if employee already exists
    const existingEmployee = await Employee.findOne({
      $or: [
        { employeeId: employeeData.employeeId },
        { 'personalInfo.email': employeeData.personalInfo.email }
      ]
    });

    if (existingEmployee) {
      return res.status(400).json({
        message: 'Employee with this ID or email already exists'
      });
    }

    const employee = new Employee(employeeData);
    await employee.save();

    const newEmployee = await Employee.findById(employee._id)
      .select('-credentials.password');

    res.status(201).json({
      success: true,
      employee: newEmployee
    });
  } catch (error) {
    console.error('Create employee error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   PUT /api/employees/:id
// @desc    Update employee
// @access  Private (HR/Admin)
router.put('/:id', requireRole(['admin', 'hr']), async (req, res) => {
  try {
    const updates = req.body;
    
    // Remove sensitive fields that shouldn't be updated via this route
    delete updates.credentials;
    delete updates._id;
    delete updates.createdAt;
    delete updates.updatedAt;

    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-credentials.password');

    if (!employee) {
      return res.status(404).json({
        message: 'Employee not found'
      });
    }

    res.json({
      success: true,
      employee
    });
  } catch (error) {
    console.error('Update employee error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   DELETE /api/employees/:id
// @desc    Delete employee (soft delete)
// @access  Private (Admin only)
router.delete('/:id', requireRole(['admin']), async (req, res) => {
  try {
    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      { 
        'employmentInfo.status': 'terminated',
        'credentials.isActive': false
      },
      { new: true }
    );

    if (!employee) {
      return res.status(404).json({
        message: 'Employee not found'
      });
    }

    res.json({
      success: true,
      message: 'Employee terminated successfully'
    });
  } catch (error) {
    console.error('Delete employee error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   GET /api/employees/:id/documents
// @desc    Get employee documents
// @access  Private
router.get('/:id/documents', async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id)
      .select('documents');

    if (!employee) {
      return res.status(404).json({
        message: 'Employee not found'
      });
    }

    // Check access permissions
    if (req.user.credentials.role !== 'admin' && 
        req.user.credentials.role !== 'hr' && 
        req.user._id.toString() !== req.params.id) {
      return res.status(403).json({
        message: 'Access denied'
      });
    }

    res.json({
      success: true,
      documents: employee.documents
    });
  } catch (error) {
    console.error('Get documents error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

module.exports = router;
