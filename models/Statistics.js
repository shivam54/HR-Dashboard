const mongoose = require('mongoose');

const statisticsSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  period: {
    type: String,
    enum: ['daily', 'weekly', 'monthly', 'yearly'],
    default: 'monthly'
  },
  metrics: {
    totalEmployees: {
      type: Number,
      default: 0
    },
    activeEmployees: {
      type: Number,
      default: 0
    },
    payrollRecords: {
      type: Number,
      default: 0
    },
    openIncidents: {
      type: Number,
      default: 0
    },
    resolvedIncidents: {
      type: Number,
      default: 0
    },
    totalIncidents: {
      type: Number,
      default: 0
    }
  },
  departmentBreakdown: [{
    department: String,
    employeeCount: Number,
    payrollRecords: Number,
    incidents: Number
  }]
}, {
  timestamps: true
});

// Index for efficient queries
statisticsSchema.index({ date: 1, period: 1 });

// Static method to get latest statistics
statisticsSchema.statics.getLatestStats = function(period = 'monthly') {
  return this.findOne({ period }).sort({ date: -1 });
};

// Static method to get previous period statistics
statisticsSchema.statics.getPreviousStats = function(period = 'monthly') {
  return this.find({ period }).sort({ date: -1 }).limit(2);
};

// Static method to calculate percentage change
statisticsSchema.statics.calculatePercentageChange = function(current, previous) {
  if (!previous || previous === 0) return 0;
  return Math.round(((current - previous) / previous) * 100);
};

module.exports = mongoose.model('Statistics', statisticsSchema);
