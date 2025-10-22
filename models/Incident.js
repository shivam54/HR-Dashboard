const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema({
  incidentId: {
    type: String,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: [
      'workplace-harassment',
      'discrimination',
      'safety-violation',
      'policy-violation',
      'theft',
      'fraud',
      'conflict',
      'performance-issue',
      'other'
    ],
    required: true
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['reported', 'under-investigation', 'resolved', 'closed', 'escalated'],
    default: 'reported'
  },
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },
  reportedAt: {
    type: Date,
    default: Date.now
  },
  involvedParties: [{
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee'
    },
    role: {
      type: String,
      enum: ['victim', 'witness', 'accused', 'reporter']
    },
    description: String
  }],
  assignedTo: {
    investigator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee'
    },
    assignedAt: Date,
    dueDate: Date
  },
  investigation: {
    startDate: Date,
    endDate: Date,
    findings: String,
    evidence: [{
      name: String,
      type: String,
      url: String,
      description: String,
      uploadedAt: {
        type: Date,
        default: Date.now
      },
      uploadedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employee'
      }
    }],
    interviews: [{
      interviewee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employee'
      },
      interviewer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employee'
      },
      date: Date,
      summary: String,
      transcript: String,
      attachments: [String]
    }],
    actions: [{
      action: String,
      takenBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employee'
      },
      takenAt: {
        type: Date,
        default: Date.now
      },
      description: String
    }]
  },
  resolution: {
    resolutionType: {
      type: String,
      enum: ['resolved', 'dismissed', 'escalated', 'ongoing']
    },
    resolutionDate: Date,
    outcome: String,
    disciplinaryActions: [{
      employee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employee'
      },
      action: {
        type: String,
        enum: ['verbal-warning', 'written-warning', 'suspension', 'termination', 'training', 'other']
      },
      description: String,
      effectiveDate: Date
    }],
    preventiveMeasures: [String],
    followUpRequired: {
      type: Boolean,
      default: false
    },
    followUpDate: Date
  },
  notifications: [{
    type: {
      type: String,
      enum: ['slack', 'email', 'system']
    },
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee'
    },
    message: String,
    sentAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['sent', 'delivered', 'failed'],
      default: 'sent'
    }
  }],
  confidentiality: {
    level: {
      type: String,
      enum: ['public', 'internal', 'confidential', 'restricted'],
      default: 'confidential'
    },
    accessLevel: {
      type: String,
      enum: ['hr-only', 'management', 'investigation-team', 'all'],
      default: 'hr-only'
    }
  },
  tags: [String],
  attachments: [{
    name: String,
    type: String,
    url: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee'
    }
  }]
}, {
  timestamps: true
});

// Index for better query performance
incidentSchema.index({ incidentId: 1 });
incidentSchema.index({ status: 1 });
incidentSchema.index({ category: 1 });
incidentSchema.index({ severity: 1 });
incidentSchema.index({ reportedBy: 1 });
incidentSchema.index({ 'assignedTo.investigator': 1 });
incidentSchema.index({ reportedAt: -1 });

// Generate incident ID before saving
incidentSchema.pre('save', function(next) {
  if (!this.incidentId) {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    this.incidentId = `INC-${year}-${random}`;
  }
  next();
});

// Update status when resolution is set
incidentSchema.pre('save', function(next) {
  if (this.resolution && this.resolution.resolutionType && this.status !== 'closed') {
    if (this.resolution.resolutionType === 'resolved' || this.resolution.resolutionType === 'dismissed') {
      this.status = 'resolved';
    } else if (this.resolution.resolutionType === 'escalated') {
      this.status = 'escalated';
    }
  }
  next();
});

module.exports = mongoose.model('Incident', incidentSchema);
