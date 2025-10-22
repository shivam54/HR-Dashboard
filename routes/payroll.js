const express = require('express');
const Payroll = require('../models/Payroll');
const Employee = require('../models/Employee');
const { requireRole, requirePermission } = require('../middleware/auth');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');

const router = express.Router();

// @route   GET /api/payroll
// @desc    Get all payroll records
// @access  Private (HR/Admin)
router.get('/', requireRole(['admin', 'hr']), async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      employeeId,
      status,
      startDate,
      endDate,
      sortBy = 'payPeriod.payDate',
      sortOrder = 'desc'
    } = req.query;

    const query = {};
    
    if (employeeId) {
      const employee = await Employee.findOne({ employeeId });
      if (employee) {
        query.employee = employee._id;
      }
    }
    
    if (status) {
      query.status = status;
    }
    
    if (startDate || endDate) {
      query['payPeriod.payDate'] = {};
      if (startDate) {
        query['payPeriod.payDate'].$gte = new Date(startDate);
      }
      if (endDate) {
        query['payPeriod.payDate'].$lte = new Date(endDate);
      }
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const payrolls = await Payroll.find(query)
      .populate('employee', 'employeeId personalInfo.firstName personalInfo.lastName personalInfo.email')
      .populate('processedBy', 'employeeId personalInfo.firstName personalInfo.lastName')
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Payroll.countDocuments(query);

    res.json({
      success: true,
      payrolls,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get payroll error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   GET /api/payroll/employee/:employeeId
// @desc    Get payroll records for specific employee
// @access  Private
router.get('/employee/:employeeId', async (req, res) => {
  try {
    const { employeeId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const employee = await Employee.findOne({ employeeId });
    if (!employee) {
      return res.status(404).json({
        message: 'Employee not found'
      });
    }

    // Check if user can view this employee's payroll
    if (req.user.credentials.role !== 'admin' && 
        req.user.credentials.role !== 'hr' && 
        req.user._id.toString() !== employee._id.toString()) {
      return res.status(403).json({
        message: 'Access denied'
      });
    }

    const payrolls = await Payroll.find({ employee: employee._id })
      .populate('processedBy', 'employeeId personalInfo.firstName personalInfo.lastName')
      .sort({ 'payPeriod.payDate': -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Payroll.countDocuments({ employee: employee._id });

    res.json({
      success: true,
      payrolls,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get employee payroll error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   POST /api/payroll
// @desc    Create new payroll record
// @access  Private (HR/Admin)
router.post('/', requireRole(['admin', 'hr']), async (req, res) => {
  try {
    const payrollData = req.body;
    
    // Verify employee exists
    const employee = await Employee.findById(payrollData.employee);
    if (!employee) {
      return res.status(404).json({
        message: 'Employee not found'
      });
    }

    // Check for duplicate payroll for the same period
    const existingPayroll = await Payroll.findOne({
      employee: payrollData.employee,
      'payPeriod.startDate': payrollData.payPeriod.startDate,
      'payPeriod.endDate': payrollData.payPeriod.endDate
    });

    if (existingPayroll) {
      return res.status(400).json({
        message: 'Payroll record already exists for this period'
      });
    }

    const payroll = new Payroll({
      ...payrollData,
      processedBy: req.user._id,
      processedAt: new Date()
    });

    await payroll.save();

    const newPayroll = await Payroll.findById(payroll._id)
      .populate('employee', 'employeeId personalInfo.firstName personalInfo.lastName personalInfo.email')
      .populate('processedBy', 'employeeId personalInfo.firstName personalInfo.lastName');

    res.status(201).json({
      success: true,
      payroll: newPayroll
    });
  } catch (error) {
    console.error('Create payroll error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   PUT /api/payroll/:id
// @desc    Update payroll record
// @access  Private (HR/Admin)
router.put('/:id', requireRole(['admin', 'hr']), async (req, res) => {
  try {
    const updates = req.body;
    
    // Remove fields that shouldn't be updated
    delete updates.employee;
    delete updates.processedBy;
    delete updates.processedAt;
    delete updates._id;
    delete updates.createdAt;
    delete updates.updatedAt;

    const payroll = await Payroll.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).populate('employee', 'employeeId personalInfo.firstName personalInfo.lastName personalInfo.email')
     .populate('processedBy', 'employeeId personalInfo.firstName personalInfo.lastName');

    if (!payroll) {
      return res.status(404).json({
        message: 'Payroll record not found'
      });
    }

    res.json({
      success: true,
      payroll
    });
  } catch (error) {
    console.error('Update payroll error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   POST /api/payroll/:id/approve
// @desc    Approve payroll record
// @access  Private (HR/Admin)
router.post('/:id/approve', requireRole(['admin', 'hr']), async (req, res) => {
  try {
    const payroll = await Payroll.findByIdAndUpdate(
      req.params.id,
      { 
        status: 'approved',
        processedBy: req.user._id,
        processedAt: new Date()
      },
      { new: true }
    ).populate('employee', 'employeeId personalInfo.firstName personalInfo.lastName personalInfo.email');

    if (!payroll) {
      return res.status(404).json({
        message: 'Payroll record not found'
      });
    }

    res.json({
      success: true,
      payroll
    });
  } catch (error) {
    console.error('Approve payroll error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   GET /api/payroll/:id/pdf
// @desc    Generate payroll PDF
// @access  Private
router.get('/:id/pdf', async (req, res) => {
  try {
    const payroll = await Payroll.findById(req.params.id)
      .populate('employee', 'employeeId personalInfo.firstName personalInfo.lastName personalInfo.email employmentInfo.position employmentInfo.department');

    if (!payroll) {
      return res.status(404).json({
        message: 'Payroll record not found'
      });
    }

    // Check access permissions
    if (req.user.credentials.role !== 'admin' && 
        req.user.credentials.role !== 'hr' && 
        req.user._id.toString() !== payroll.employee._id.toString()) {
      return res.status(403).json({
        message: 'Access denied'
      });
    }

    // Create PDF
    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="payroll-${payroll.employee.employeeId}-${payroll.payPeriod.payDate.toISOString().split('T')[0]}.pdf"`);
    
    doc.pipe(res);

    // PDF content
    doc.fontSize(20).text('Payroll Statement', 50, 50);
    doc.fontSize(12);
    
    // Employee info
    doc.text(`Employee: ${payroll.employee.personalInfo.firstName} ${payroll.employee.personalInfo.lastName}`, 50, 100);
    doc.text(`Employee ID: ${payroll.employee.employeeId}`, 50, 120);
    doc.text(`Position: ${payroll.employee.employmentInfo.position}`, 50, 140);
    doc.text(`Department: ${payroll.employee.employmentInfo.department}`, 50, 160);
    
    // Pay period
    doc.text(`Pay Period: ${payroll.payPeriod.startDate.toDateString()} - ${payroll.payPeriod.endDate.toDateString()}`, 50, 200);
    doc.text(`Pay Date: ${payroll.payPeriod.payDate.toDateString()}`, 50, 220);
    
    // Earnings
    doc.text('EARNINGS:', 50, 280);
    doc.text(`Base Salary: $${payroll.earnings.baseSalary.toFixed(2)}`, 70, 300);
    if (payroll.earnings.overtime.amount > 0) {
      doc.text(`Overtime (${payroll.earnings.overtime.hours} hrs @ $${payroll.earnings.overtime.rate}/hr): $${payroll.earnings.overtime.amount.toFixed(2)}`, 70, 320);
    }
    doc.text(`Total Earnings: $${payroll.earnings.totalEarnings.toFixed(2)}`, 70, 360);
    
    // Deductions
    doc.text('DEDUCTIONS:', 50, 400);
    doc.text(`Federal Tax: $${payroll.deductions.taxes.federal.toFixed(2)}`, 70, 420);
    doc.text(`State Tax: $${payroll.deductions.taxes.state.toFixed(2)}`, 70, 440);
    doc.text(`Social Security: $${payroll.deductions.taxes.socialSecurity.toFixed(2)}`, 70, 460);
    doc.text(`Medicare: $${payroll.deductions.taxes.medicare.toFixed(2)}`, 70, 480);
    doc.text(`Total Deductions: $${payroll.deductions.totalDeductions.toFixed(2)}`, 70, 520);
    
    // Net pay
    doc.fontSize(16).text(`NET PAY: $${payroll.netPay.toFixed(2)}`, 50, 580);
    
    doc.end();
  } catch (error) {
    console.error('Generate PDF error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   GET /api/payroll/export/excel
// @desc    Export payroll data to Excel
// @access  Private (HR/Admin)
router.get('/export/excel', requireRole(['admin', 'hr']), async (req, res) => {
  try {
    const { startDate, endDate, department } = req.query;
    
    const query = {};
    if (startDate || endDate) {
      query['payPeriod.payDate'] = {};
      if (startDate) query['payPeriod.payDate'].$gte = new Date(startDate);
      if (endDate) query['payPeriod.payDate'].$lte = new Date(endDate);
    }
    
    if (department) {
      const employees = await Employee.find({ 'employmentInfo.department': department });
      query.employee = { $in: employees.map(emp => emp._id) };
    }

    const payrolls = await Payroll.find(query)
      .populate('employee', 'employeeId personalInfo.firstName personalInfo.lastName employmentInfo.department');

    // Create Excel workbook
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Payroll Report');

    // Add headers
    worksheet.columns = [
      { header: 'Employee ID', key: 'employeeId', width: 15 },
      { header: 'Name', key: 'name', width: 25 },
      { header: 'Department', key: 'department', width: 20 },
      { header: 'Pay Period', key: 'payPeriod', width: 25 },
      { header: 'Base Salary', key: 'baseSalary', width: 15 },
      { header: 'Overtime', key: 'overtime', width: 15 },
      { header: 'Total Earnings', key: 'totalEarnings', width: 15 },
      { header: 'Total Deductions', key: 'totalDeductions', width: 15 },
      { header: 'Net Pay', key: 'netPay', width: 15 },
      { header: 'Status', key: 'status', width: 15 }
    ];

    // Add data rows
    payrolls.forEach(payroll => {
      worksheet.addRow({
        employeeId: payroll.employee.employeeId,
        name: `${payroll.employee.personalInfo.firstName} ${payroll.employee.personalInfo.lastName}`,
        department: payroll.employee.employmentInfo.department,
        payPeriod: `${payroll.payPeriod.startDate.toDateString()} - ${payroll.payPeriod.endDate.toDateString()}`,
        baseSalary: payroll.earnings.baseSalary,
        overtime: payroll.earnings.overtime.amount,
        totalEarnings: payroll.earnings.totalEarnings,
        totalDeductions: payroll.deductions.totalDeductions,
        netPay: payroll.netPay,
        status: payroll.status
      });
    });

    // Style the header row
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' }
    };

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="payroll-report.xlsx"');
    
    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Export Excel error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

module.exports = router;
