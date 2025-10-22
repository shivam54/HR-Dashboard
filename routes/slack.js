const express = require('express');
const { WebClient } = require('@slack/web-api');
const Employee = require('../models/Employee');
const Incident = require('../models/Incident');
const Payroll = require('../models/Payroll');
const { requireRole } = require('../middleware/auth');

const router = express.Router();

// Initialize Slack client
const slack = new WebClient(process.env.SLACK_BOT_TOKEN);

// @route   POST /api/slack/connect
// @desc    Connect employee Slack account
// @access  Private
router.post('/connect', async (req, res) => {
  try {
    const { slackUserId, teamId } = req.body;

    // Verify Slack user exists
    try {
      const userInfo = await slack.users.info({ user: slackUserId });
      if (!userInfo.ok) {
        return res.status(400).json({
          message: 'Invalid Slack user ID'
        });
      }
    } catch (error) {
      return res.status(400).json({
        message: 'Invalid Slack user ID'
      });
    }

    // Update employee Slack info
    const employee = await Employee.findByIdAndUpdate(
      req.user._id,
      {
        'slackInfo.userId': slackUserId,
        'slackInfo.teamId': teamId,
        'slackInfo.isConnected': true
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
      message: 'Slack account connected successfully'
    });
  } catch (error) {
    console.error('Connect Slack error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   POST /api/slack/disconnect
// @desc    Disconnect employee Slack account
// @access  Private
router.post('/disconnect', async (req, res) => {
  try {
    const employee = await Employee.findByIdAndUpdate(
      req.user._id,
      {
        'slackInfo.isConnected': false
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
      message: 'Slack account disconnected successfully'
    });
  } catch (error) {
    console.error('Disconnect Slack error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   POST /api/slack/send-message
// @desc    Send message to Slack user
// @access  Private (HR/Admin)
router.post('/send-message', requireRole(['admin', 'hr']), async (req, res) => {
  try {
    const { employeeId, message, channel } = req.body;

    const employee = await Employee.findOne({ employeeId });
    if (!employee || !employee.slackInfo.isConnected) {
      return res.status(404).json({
        message: 'Employee not found or Slack not connected'
      });
    }

    const result = await slack.chat.postMessage({
      channel: channel || employee.slackInfo.userId,
      text: message,
      username: 'HR Bot'
    });

    if (!result.ok) {
      return res.status(400).json({
        message: 'Failed to send message',
        error: result.error
      });
    }

    res.json({
      success: true,
      message: 'Message sent successfully',
      ts: result.ts
    });
  } catch (error) {
    console.error('Send Slack message error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   POST /api/slack/notify-incident
// @desc    Send incident notification to Slack
// @access  Private
router.post('/notify-incident', async (req, res) => {
  try {
    const { incidentId, channel } = req.body;

    const incident = await Incident.findById(incidentId)
      .populate('reportedBy', 'employeeId personalInfo.firstName personalInfo.lastName slackInfo')
      .populate('assignedTo.investigator', 'employeeId personalInfo.firstName personalInfo.lastName slackInfo');

    if (!incident) {
      return res.status(404).json({
        message: 'Incident not found'
      });
    }

    const message = {
      channel: channel || '#hr-incidents',
      blocks: [
        {
          type: 'header',
          text: {
            type: 'plain_text',
            text: `🚨 New Incident: ${incident.title}`
          }
        },
        {
          type: 'section',
          fields: [
            {
              type: 'mrkdwn',
              text: `*Incident ID:* ${incident.incidentId}`
            },
            {
              type: 'mrkdwn',
              text: `*Category:* ${incident.category}`
            },
            {
              type: 'mrkdwn',
              text: `*Severity:* ${incident.severity}`
            },
            {
              type: 'mrkdwn',
              text: `*Status:* ${incident.status}`
            },
            {
              type: 'mrkdwn',
              text: `*Reported by:* ${incident.reportedBy.personalInfo.firstName} ${incident.reportedBy.personalInfo.lastName}`
            },
            {
              type: 'mrkdwn',
              text: `*Reported at:* ${incident.reportedAt.toLocaleString()}`
            }
          ]
        },
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*Description:*\n${incident.description}`
          }
        }
      ]
    };

    if (incident.assignedTo.investigator) {
      message.blocks.push({
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*Assigned to:* ${incident.assignedTo.investigator.personalInfo.firstName} ${incident.assignedTo.investigator.personalInfo.lastName}`
        }
      });
    }

    const result = await slack.chat.postMessage(message);

    if (!result.ok) {
      return res.status(400).json({
        message: 'Failed to send notification',
        error: result.error
      });
    }

    // Add notification record to incident
    incident.notifications.push({
      type: 'slack',
      message: `Incident notification sent to ${channel || '#hr-incidents'}`,
      sentAt: new Date(),
      status: 'sent'
    });
    await incident.save();

    res.json({
      success: true,
      message: 'Incident notification sent successfully'
    });
  } catch (error) {
    console.error('Notify incident error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   POST /api/slack/notify-payroll
// @desc    Send payroll notification to Slack
// @access  Private (HR/Admin)
router.post('/notify-payroll', requireRole(['admin', 'hr']), async (req, res) => {
  try {
    const { payrollId, channel } = req.body;

    const payroll = await Payroll.findById(payrollId)
      .populate('employee', 'employeeId personalInfo.firstName personalInfo.lastName slackInfo');

    if (!payroll) {
      return res.status(404).json({
        message: 'Payroll record not found'
      });
    }

    const message = {
      channel: channel || '#hr-payroll',
      blocks: [
        {
          type: 'header',
          text: {
            type: 'plain_text',
            text: `💰 Payroll Processed: ${payroll.employee.personalInfo.firstName} ${payroll.employee.personalInfo.lastName}`
          }
        },
        {
          type: 'section',
          fields: [
            {
              type: 'mrkdwn',
              text: `*Employee ID:* ${payroll.employee.employeeId}`
            },
            {
              type: 'mrkdwn',
              text: `*Pay Period:* ${payroll.payPeriod.startDate.toDateString()} - ${payroll.payPeriod.endDate.toDateString()}`
            },
            {
              type: 'mrkdwn',
              text: `*Pay Date:* ${payroll.payPeriod.payDate.toDateString()}`
            },
            {
              type: 'mrkdwn',
              text: `*Status:* ${payroll.status}`
            },
            {
              type: 'mrkdwn',
              text: `*Total Earnings:* $${payroll.earnings.totalEarnings.toFixed(2)}`
            },
            {
              type: 'mrkdwn',
              text: `*Total Deductions:* $${payroll.deductions.totalDeductions.toFixed(2)}`
            },
            {
              type: 'mrkdwn',
              text: `*Net Pay:* $${payroll.netPay.toFixed(2)}`
            }
          ]
        }
      ]
    };

    const result = await slack.chat.postMessage(message);

    if (!result.ok) {
      return res.status(400).json({
        message: 'Failed to send notification',
        error: result.error
      });
    }

    res.json({
      success: true,
      message: 'Payroll notification sent successfully'
    });
  } catch (error) {
    console.error('Notify payroll error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   GET /api/slack/channels
// @desc    Get available Slack channels
// @access  Private (HR/Admin)
router.get('/channels', requireRole(['admin', 'hr']), async (req, res) => {
  try {
    const result = await slack.conversations.list({
      types: 'public_channel,private_channel'
    });

    if (!result.ok) {
      return res.status(400).json({
        message: 'Failed to fetch channels',
        error: result.error
      });
    }

    const channels = result.channels.map(channel => ({
      id: channel.id,
      name: channel.name,
      isPrivate: channel.is_private,
      isMember: channel.is_member
    }));

    res.json({
      success: true,
      channels
    });
  } catch (error) {
    console.error('Get Slack channels error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   POST /api/slack/webhook
// @desc    Handle Slack webhook events
// @access  Public (Slack webhook)
router.post('/webhook', async (req, res) => {
  try {
    const { type, event } = req.body;

    // Handle different event types
    switch (type) {
      case 'url_verification':
        return res.json({ challenge: req.body.challenge });
      
      case 'event_callback':
        if (event.type === 'app_mention') {
          // Handle app mentions
          console.log('Slack app mentioned:', event);
        }
        break;
      
      default:
        console.log('Unhandled Slack event type:', type);
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Slack webhook error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

module.exports = router;
