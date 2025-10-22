const express = require('express');
const { google } = require('googleapis');
const Employee = require('../models/Employee');
const Incident = require('../models/Incident');
const Payroll = require('../models/Payroll');
const { requireRole } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/google/connect
// @desc    Connect employee Google account
// @access  Private
router.post('/connect', async (req, res) => {
  try {
    const { accessToken, refreshToken, userId, email } = req.body;

    // Update employee Google info
    const employee = await Employee.findByIdAndUpdate(
      req.user._id,
      {
        'googleInfo.userId': userId,
        'googleInfo.email': email,
        'googleInfo.isConnected': true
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
      message: 'Google account connected successfully'
    });
  } catch (error) {
    console.error('Connect Google error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   POST /api/google/disconnect
// @desc    Disconnect employee Google account
// @access  Private
router.post('/disconnect', async (req, res) => {
  try {
    const employee = await Employee.findByIdAndUpdate(
      req.user._id,
      {
        'googleInfo.isConnected': false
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
      message: 'Google account disconnected successfully'
    });
  } catch (error) {
    console.error('Disconnect Google error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   POST /api/google/calendar/event
// @desc    Create calendar event
// @access  Private
router.post('/calendar/event', async (req, res) => {
  try {
    const { summary, description, start, end, attendees } = req.body;

    const employee = await Employee.findById(req.user._id);
    if (!employee || !employee.googleInfo.isConnected) {
      return res.status(400).json({
        message: 'Google account not connected'
      });
    }

    // Initialize Google Calendar API
    const auth = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );

    // Note: In production, you would store and use the actual access token
    // For this example, we'll assume the token is passed in the request
    const { accessToken } = req.body;
    auth.setCredentials({ access_token: accessToken });

    const calendar = google.calendar({ version: 'v3', auth });

    const event = {
      summary,
      description,
      start: {
        dateTime: start,
        timeZone: 'UTC'
      },
      end: {
        dateTime: end,
        timeZone: 'UTC'
      },
      attendees: attendees || [],
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'email', minutes: 24 * 60 },
          { method: 'popup', minutes: 10 }
        ]
      }
    };

    const result = await calendar.events.insert({
      calendarId: 'primary',
      resource: event
    });

    res.json({
      success: true,
      event: result.data
    });
  } catch (error) {
    console.error('Create calendar event error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   GET /api/google/calendar/events
// @desc    Get calendar events
// @access  Private
router.get('/calendar/events', async (req, res) => {
  try {
    const { timeMin, timeMax, maxResults = 10 } = req.query;

    const employee = await Employee.findById(req.user._id);
    if (!employee || !employee.googleInfo.isConnected) {
      return res.status(400).json({
        message: 'Google account not connected'
      });
    }

    const auth = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );

    const { accessToken } = req.body;
    auth.setCredentials({ access_token: accessToken });

    const calendar = google.calendar({ version: 'v3', auth });

    const result = await calendar.events.list({
      calendarId: 'primary',
      timeMin: timeMin || new Date().toISOString(),
      timeMax: timeMax,
      maxResults: parseInt(maxResults),
      singleEvents: true,
      orderBy: 'startTime'
    });

    res.json({
      success: true,
      events: result.data.items
    });
  } catch (error) {
    console.error('Get calendar events error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   POST /api/google/drive/upload
// @desc    Upload file to Google Drive
// @access  Private
router.post('/drive/upload', async (req, res) => {
  try {
    const { fileName, fileContent, mimeType, folderId } = req.body;

    const employee = await Employee.findById(req.user._id);
    if (!employee || !employee.googleInfo.isConnected) {
      return res.status(400).json({
        message: 'Google account not connected'
      });
    }

    const auth = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );

    const { accessToken } = req.body;
    auth.setCredentials({ access_token: accessToken });

    const drive = google.drive({ version: 'v3', auth });

    const fileMetadata = {
      name: fileName,
      parents: [folderId || process.env.GOOGLE_DRIVE_FOLDER_ID]
    };

    const media = {
      mimeType: mimeType,
      body: fileContent
    };

    const result = await drive.files.create({
      resource: fileMetadata,
      media: media,
      fields: 'id,name,webViewLink'
    });

    res.json({
      success: true,
      file: result.data
    });
  } catch (error) {
    console.error('Upload to Drive error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   GET /api/google/drive/files
// @desc    Get files from Google Drive
// @access  Private
router.get('/drive/files', async (req, res) => {
  try {
    const { folderId, pageSize = 10 } = req.query;

    const employee = await Employee.findById(req.user._id);
    if (!employee || !employee.googleInfo.isConnected) {
      return res.status(400).json({
        message: 'Google account not connected'
      });
    }

    const auth = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );

    const { accessToken } = req.body;
    auth.setCredentials({ access_token: accessToken });

    const drive = google.drive({ version: 'v3', auth });

    const query = folderId ? `'${folderId}' in parents` : undefined;

    const result = await drive.files.list({
      q: query,
      pageSize: parseInt(pageSize),
      fields: 'nextPageToken, files(id,name,mimeType,createdTime,modifiedTime,webViewLink)'
    });

    res.json({
      success: true,
      files: result.data.files
    });
  } catch (error) {
    console.error('Get Drive files error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   POST /api/google/sheets/create
// @desc    Create Google Sheet
// @access  Private
router.post('/sheets/create', async (req, res) => {
  try {
    const { title, headers, data } = req.body;

    const employee = await Employee.findById(req.user._id);
    if (!employee || !employee.googleInfo.isConnected) {
      return res.status(400).json({
        message: 'Google account not connected'
      });
    }

    const auth = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );

    const { accessToken } = req.body;
    auth.setCredentials({ access_token: accessToken });

    const sheets = google.sheets({ version: 'v4', auth });

    // Create new spreadsheet
    const spreadsheet = await sheets.spreadsheets.create({
      resource: {
        properties: {
          title: title || 'HR Report'
        }
      }
    });

    const spreadsheetId = spreadsheet.data.spreadsheetId;

    // Add headers and data if provided
    if (headers && data) {
      const values = [headers, ...data];
      
      await sheets.spreadsheets.values.update({
        spreadsheetId: spreadsheetId,
        range: 'A1',
        valueInputOption: 'RAW',
        resource: {
          values: values
        }
      });
    }

    res.json({
      success: true,
      spreadsheet: {
        id: spreadsheetId,
        url: spreadsheet.data.spreadsheetUrl
      }
    });
  } catch (error) {
    console.error('Create Google Sheet error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   POST /api/google/sheets/export-payroll
// @desc    Export payroll data to Google Sheets
// @access  Private (HR/Admin)
router.post('/sheets/export-payroll', requireRole(['admin', 'hr']), async (req, res) => {
  try {
    const { startDate, endDate, department } = req.body;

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

    const headers = [
      'Employee ID',
      'Name',
      'Department',
      'Pay Period Start',
      'Pay Period End',
      'Base Salary',
      'Overtime',
      'Total Earnings',
      'Total Deductions',
      'Net Pay',
      'Status'
    ];

    const data = payrolls.map(payroll => [
      payroll.employee.employeeId,
      `${payroll.employee.personalInfo.firstName} ${payroll.employee.personalInfo.lastName}`,
      payroll.employee.employmentInfo.department,
      payroll.payPeriod.startDate.toDateString(),
      payroll.payPeriod.endDate.toDateString(),
      payroll.earnings.baseSalary,
      payroll.earnings.overtime.amount,
      payroll.earnings.totalEarnings,
      payroll.deductions.totalDeductions,
      payroll.netPay,
      payroll.status
    ]);

    const employee = await Employee.findById(req.user._id);
    if (!employee || !employee.googleInfo.isConnected) {
      return res.status(400).json({
        message: 'Google account not connected'
      });
    }

    const auth = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );

    const { accessToken } = req.body;
    auth.setCredentials({ access_token: accessToken });

    const sheets = google.sheets({ version: 'v4', auth });

    // Create new spreadsheet
    const spreadsheet = await sheets.spreadsheets.create({
      resource: {
        properties: {
          title: `Payroll Report - ${new Date().toISOString().split('T')[0]}`
        }
      }
    });

    const spreadsheetId = spreadsheet.data.spreadsheetId;

    // Add data
    const values = [headers, ...data];
    
    await sheets.spreadsheets.values.update({
      spreadsheetId: spreadsheetId,
      range: 'A1',
      valueInputOption: 'RAW',
      resource: {
        values: values
      }
    });

    res.json({
      success: true,
      spreadsheet: {
        id: spreadsheetId,
        url: spreadsheet.data.spreadsheetUrl
      }
    });
  } catch (error) {
    console.error('Export payroll to Sheets error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

module.exports = router;
