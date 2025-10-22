const express = require('express');
const Incident = require('../models/Incident');
const Employee = require('../models/Employee');
const { requireRole, requirePermission } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/incidents
// @desc    Get all incidents
// @access  Private (HR/Admin)
router.get('/', requireRole(['admin', 'hr']), async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      category,
      severity,
      assignedTo,
      sortBy = 'reportedAt',
      sortOrder = 'desc'
    } = req.query;

    const query = {};
    
    if (status) {
      query.status = status;
    }
    
    if (category) {
      query.category = category;
    }
    
    if (severity) {
      query.severity = severity;
    }
    
    if (assignedTo) {
      query['assignedTo.investigator'] = assignedTo;
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const incidents = await Incident.find(query)
      .populate('reportedBy', 'employeeId personalInfo.firstName personalInfo.lastName personalInfo.email')
      .populate('assignedTo.investigator', 'employeeId personalInfo.firstName personalInfo.lastName')
      .populate('involvedParties.employee', 'employeeId personalInfo.firstName personalInfo.lastName')
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Incident.countDocuments(query);

    res.json({
      success: true,
      incidents,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get incidents error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   GET /api/incidents/my-incidents
// @desc    Get incidents reported by current user
// @access  Private
router.get('/my-incidents', async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const incidents = await Incident.find({ reportedBy: req.user._id })
      .populate('assignedTo.investigator', 'employeeId personalInfo.firstName personalInfo.lastName')
      .populate('involvedParties.employee', 'employeeId personalInfo.firstName personalInfo.lastName')
      .sort({ reportedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Incident.countDocuments({ reportedBy: req.user._id });

    res.json({
      success: true,
      incidents,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get my incidents error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   GET /api/incidents/:id
// @desc    Get incident by ID
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id)
      .populate('reportedBy', 'employeeId personalInfo.firstName personalInfo.lastName personalInfo.email')
      .populate('assignedTo.investigator', 'employeeId personalInfo.firstName personalInfo.lastName personalInfo.email')
      .populate('involvedParties.employee', 'employeeId personalInfo.firstName personalInfo.lastName personalInfo.email')
      .populate('investigation.interviews.interviewee', 'employeeId personalInfo.firstName personalInfo.lastName')
      .populate('investigation.interviews.interviewer', 'employeeId personalInfo.firstName personalInfo.lastName');

    if (!incident) {
      return res.status(404).json({
        message: 'Incident not found'
      });
    }

    // Check access permissions
    const canAccess = 
      req.user.credentials.role === 'admin' ||
      req.user.credentials.role === 'hr' ||
      incident.reportedBy._id.toString() === req.user._id.toString() ||
      incident.assignedTo.investigator?._id.toString() === req.user._id.toString() ||
      incident.involvedParties.some(party => 
        party.employee._id.toString() === req.user._id.toString()
      );

    if (!canAccess) {
      return res.status(403).json({
        message: 'Access denied'
      });
    }

    res.json({
      success: true,
      incident
    });
  } catch (error) {
    console.error('Get incident error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   POST /api/incidents
// @desc    Create new incident
// @access  Private
router.post('/', async (req, res) => {
  try {
    const incidentData = {
      ...req.body,
      reportedBy: req.user._id
    };

    const incident = new Incident(incidentData);
    await incident.save();

    const newIncident = await Incident.findById(incident._id)
      .populate('reportedBy', 'employeeId personalInfo.firstName personalInfo.lastName personalInfo.email');

    res.status(201).json({
      success: true,
      incident: newIncident
    });
  } catch (error) {
    console.error('Create incident error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   PUT /api/incidents/:id
// @desc    Update incident
// @access  Private (HR/Admin or assigned investigator)
router.put('/:id', async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id);
    
    if (!incident) {
      return res.status(404).json({
        message: 'Incident not found'
      });
    }

    // Check permissions
    const canUpdate = 
      req.user.credentials.role === 'admin' ||
      req.user.credentials.role === 'hr' ||
      incident.assignedTo.investigator?.toString() === req.user._id.toString();

    if (!canUpdate) {
      return res.status(403).json({
        message: 'Access denied'
      });
    }

    const updates = req.body;
    
    // Remove fields that shouldn't be updated
    delete updates.reportedBy;
    delete updates.reportedAt;
    delete updates._id;
    delete updates.createdAt;
    delete updates.updatedAt;

    const updatedIncident = await Incident.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).populate('reportedBy', 'employeeId personalInfo.firstName personalInfo.lastName personalInfo.email')
     .populate('assignedTo.investigator', 'employeeId personalInfo.firstName personalInfo.lastName personalInfo.email');

    res.json({
      success: true,
      incident: updatedIncident
    });
  } catch (error) {
    console.error('Update incident error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   POST /api/incidents/:id/assign
// @desc    Assign incident to investigator
// @access  Private (HR/Admin)
router.post('/:id/assign', requireRole(['admin', 'hr']), async (req, res) => {
  try {
    const { investigatorId, dueDate } = req.body;

    const investigator = await Employee.findById(investigatorId);
    if (!investigator) {
      return res.status(404).json({
        message: 'Investigator not found'
      });
    }

    const incident = await Incident.findByIdAndUpdate(
      req.params.id,
      {
        'assignedTo.investigator': investigatorId,
        'assignedTo.assignedAt': new Date(),
        'assignedTo.dueDate': dueDate ? new Date(dueDate) : null,
        status: 'under-investigation'
      },
      { new: true }
    ).populate('assignedTo.investigator', 'employeeId personalInfo.firstName personalInfo.lastName personalInfo.email');

    if (!incident) {
      return res.status(404).json({
        message: 'Incident not found'
      });
    }

    res.json({
      success: true,
      incident
    });
  } catch (error) {
    console.error('Assign incident error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   POST /api/incidents/:id/evidence
// @desc    Add evidence to incident
// @access  Private (HR/Admin or assigned investigator)
router.post('/:id/evidence', async (req, res) => {
  try {
    const { name, type, url, description } = req.body;

    const incident = await Incident.findById(req.params.id);
    
    if (!incident) {
      return res.status(404).json({
        message: 'Incident not found'
      });
    }

    // Check permissions
    const canAddEvidence = 
      req.user.credentials.role === 'admin' ||
      req.user.credentials.role === 'hr' ||
      incident.assignedTo.investigator?.toString() === req.user._id.toString();

    if (!canAddEvidence) {
      return res.status(403).json({
        message: 'Access denied'
      });
    }

    const evidence = {
      name,
      type,
      url,
      description,
      uploadedBy: req.user._id
    };

    incident.investigation.evidence.push(evidence);
    await incident.save();

    res.json({
      success: true,
      evidence
    });
  } catch (error) {
    console.error('Add evidence error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   POST /api/incidents/:id/interview
// @desc    Add interview to incident
// @access  Private (HR/Admin or assigned investigator)
router.post('/:id/interview', async (req, res) => {
  try {
    const { intervieweeId, summary, transcript } = req.body;

    const incident = await Incident.findById(req.params.id);
    
    if (!incident) {
      return res.status(404).json({
        message: 'Incident not found'
      });
    }

    // Check permissions
    const canAddInterview = 
      req.user.credentials.role === 'admin' ||
      req.user.credentials.role === 'hr' ||
      incident.assignedTo.investigator?.toString() === req.user._id.toString();

    if (!canAddInterview) {
      return res.status(403).json({
        message: 'Access denied'
      });
    }

    const interview = {
      interviewee: intervieweeId,
      interviewer: req.user._id,
      date: new Date(),
      summary,
      transcript
    };

    incident.investigation.interviews.push(interview);
    await incident.save();

    const updatedIncident = await Incident.findById(incident._id)
      .populate('investigation.interviews.interviewee', 'employeeId personalInfo.firstName personalInfo.lastName')
      .populate('investigation.interviews.interviewer', 'employeeId personalInfo.firstName personalInfo.lastName');

    res.json({
      success: true,
      incident: updatedIncident
    });
  } catch (error) {
    console.error('Add interview error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   POST /api/incidents/:id/resolve
// @desc    Resolve incident
// @access  Private (HR/Admin or assigned investigator)
router.post('/:id/resolve', async (req, res) => {
  try {
    const { resolutionType, outcome, disciplinaryActions, preventiveMeasures, followUpRequired, followUpDate } = req.body;

    const incident = await Incident.findById(req.params.id);
    
    if (!incident) {
      return res.status(404).json({
        message: 'Incident not found'
      });
    }

    // Check permissions
    const canResolve = 
      req.user.credentials.role === 'admin' ||
      req.user.credentials.role === 'hr' ||
      incident.assignedTo.investigator?.toString() === req.user._id.toString();

    if (!canResolve) {
      return res.status(403).json({
        message: 'Access denied'
      });
    }

    incident.resolution = {
      resolutionType,
      outcome,
      disciplinaryActions: disciplinaryActions || [],
      preventiveMeasures: preventiveMeasures || [],
      followUpRequired: followUpRequired || false,
      followUpDate: followUpDate ? new Date(followUpDate) : null,
      resolutionDate: new Date()
    };

    incident.status = resolutionType === 'escalated' ? 'escalated' : 'resolved';
    await incident.save();

    res.json({
      success: true,
      incident
    });
  } catch (error) {
    console.error('Resolve incident error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   GET /api/incidents/stats/overview
// @desc    Get incident statistics
// @access  Private (HR/Admin)
router.get('/stats/overview', requireRole(['admin', 'hr']), async (req, res) => {
  try {
    const totalIncidents = await Incident.countDocuments();
    const openIncidents = await Incident.countDocuments({ status: { $in: ['reported', 'under-investigation'] } });
    const resolvedIncidents = await Incident.countDocuments({ status: 'resolved' });
    
    const incidentsByCategory = await Incident.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    const incidentsBySeverity = await Incident.aggregate([
      { $group: { _id: '$severity', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      stats: {
        total: totalIncidents,
        open: openIncidents,
        resolved: resolvedIncidents,
        byCategory: incidentsByCategory,
        bySeverity: incidentsBySeverity
      }
    });
  } catch (error) {
    console.error('Get incident stats error:', error);
    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

module.exports = router;
