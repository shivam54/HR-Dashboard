const Employee = require('../models/Employee');
const Payroll = require('../models/Payroll');
const Incident = require('../models/Incident');
const Statistics = require('../models/Statistics');

class StatisticsService {
  // Calculate current statistics
  static async calculateCurrentStats() {
    try {
      const [
        totalEmployees,
        activeEmployees,
        payrollRecords,
        openIncidents,
        resolvedIncidents,
        totalIncidents
      ] = await Promise.all([
        Employee.countDocuments(),
        Employee.countDocuments({ 'employmentInfo.status': 'active' }),
        Payroll.countDocuments(),
        Incident.countDocuments({ status: { $in: ['open', 'investigating', 'pending'] } }),
        Incident.countDocuments({ status: 'resolved' }),
        Incident.countDocuments()
      ]);

      return {
        totalEmployees,
        activeEmployees,
        payrollRecords,
        openIncidents,
        resolvedIncidents,
        totalIncidents
      };
    } catch (error) {
      console.error('Error calculating current stats:', error);
      throw error;
    }
  }

  // Get dashboard statistics with percentage changes
  static async getDashboardStats() {
    try {
      // Get current statistics
      const currentStats = await this.calculateCurrentStats();
      
      // Get previous month statistics
      const previousStats = await Statistics.getLatestStats('monthly');
      
      // Calculate percentage changes
      const changes = {
        totalEmployees: this.calculatePercentageChange(
          currentStats.totalEmployees,
          previousStats?.metrics?.totalEmployees || 0
        ),
        payrollRecords: this.calculatePercentageChange(
          currentStats.payrollRecords,
          previousStats?.metrics?.payrollRecords || 0
        ),
        openIncidents: this.calculatePercentageChange(
          currentStats.openIncidents,
          previousStats?.metrics?.openIncidents || 0
        ),
        resolvedIncidents: this.calculatePercentageChange(
          currentStats.resolvedIncidents,
          previousStats?.metrics?.resolvedIncidents || 0
        )
      };

      return {
        current: currentStats,
        changes,
        lastUpdated: new Date()
      };
    } catch (error) {
      console.error('Error getting dashboard stats:', error);
      throw error;
    }
  }

  // Calculate percentage change
  static calculatePercentageChange(current, previous) {
    if (!previous || previous === 0) {
      return current > 0 ? 100 : 0; // If no previous data, show 100% if current > 0
    }
    return Math.round(((current - previous) / previous) * 100);
  }

  // Save current statistics to database
  static async saveCurrentStats() {
    try {
      const currentStats = await this.calculateCurrentStats();
      
      // Get department breakdown
      const departmentStats = await Employee.aggregate([
        {
          $group: {
            _id: '$employmentInfo.department',
            employeeCount: { $sum: 1 },
            activeCount: {
              $sum: {
                $cond: [{ $eq: ['$employmentInfo.status', 'active'] }, 1, 0]
              }
            }
          }
        }
      ]);

      const departmentBreakdown = departmentStats.map(dept => ({
        department: dept._id,
        employeeCount: dept.employeeCount,
        payrollRecords: 0, // Could be calculated from payroll data
        incidents: 0 // Could be calculated from incident data
      }));

      const statistics = new Statistics({
        date: new Date(),
        period: 'monthly',
        metrics: currentStats,
        departmentBreakdown
      });

      await statistics.save();
      return statistics;
    } catch (error) {
      console.error('Error saving current stats:', error);
      throw error;
    }
  }

  // Get historical data for charts
  static async getHistoricalData(period = 'monthly', limit = 12) {
    try {
      return await Statistics.find({ period })
        .sort({ date: -1 })
        .limit(limit);
    } catch (error) {
      console.error('Error getting historical data:', error);
      throw error;
    }
  }

  // Initialize with some historical data for demo purposes
  static async initializeHistoricalData() {
    try {
      const existingStats = await Statistics.countDocuments();
      if (existingStats > 0) return; // Already initialized

      // Create some historical data for the past 6 months
      const monthsAgo = [5, 4, 3, 2, 1, 0];
      const baseStats = {
        totalEmployees: 1,
        activeEmployees: 1,
        payrollRecords: 0,
        openIncidents: 0,
        resolvedIncidents: 0,
        totalIncidents: 0
      };

      for (let i = 0; i < monthsAgo.length; i++) {
        const date = new Date();
        date.setMonth(date.getMonth() - monthsAgo[i]);
        
        const stats = new Statistics({
          date,
          period: 'monthly',
          metrics: {
            totalEmployees: baseStats.totalEmployees + i,
            activeEmployees: baseStats.activeEmployees + i,
            payrollRecords: baseStats.payrollRecords + (i * 2),
            openIncidents: Math.max(0, baseStats.openIncidents + (i - 2)),
            resolvedIncidents: baseStats.resolvedIncidents + (i * 3),
            totalIncidents: baseStats.totalIncidents + (i * 3)
          },
          departmentBreakdown: []
        });

        await stats.save();
      }

      console.log('Historical data initialized successfully');
    } catch (error) {
      console.error('Error initializing historical data:', error);
      throw error;
    }
  }
}

module.exports = StatisticsService;
