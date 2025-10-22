const mongoose = require('mongoose');
const Statistics = require('../models/Statistics');
const StatisticsService = require('../services/statisticsService');
require('dotenv').config();

async function seedHistoricalData() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hr_application', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected to MongoDB');

    // Clear existing statistics
    await Statistics.deleteMany({});
    console.log('Cleared existing statistics');

    // Create historical data for the past 6 months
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
      
      // Simulate realistic growth patterns
      const employeeGrowth = Math.floor(Math.random() * 3) + 1; // 1-3 new employees per month
      const payrollGrowth = Math.floor(Math.random() * 5) + 2; // 2-6 payroll records per month
      const incidentVariation = Math.floor(Math.random() * 3) - 1; // -1 to 1 incident variation
      
      const stats = new Statistics({
        date,
        period: 'monthly',
        metrics: {
          totalEmployees: baseStats.totalEmployees + (employeeGrowth * i),
          activeEmployees: baseStats.activeEmployees + (employeeGrowth * i),
          payrollRecords: baseStats.payrollRecords + (payrollGrowth * i),
          openIncidents: Math.max(0, baseStats.openIncidents + (incidentVariation * i)),
          resolvedIncidents: baseStats.resolvedIncidents + (Math.max(0, incidentVariation * i)),
          totalIncidents: baseStats.totalIncidents + (Math.max(0, incidentVariation * i))
        },
        departmentBreakdown: [
          {
            department: 'Engineering',
            employeeCount: Math.floor((baseStats.totalEmployees + (employeeGrowth * i)) * 0.4),
            payrollRecords: Math.floor((baseStats.payrollRecords + (payrollGrowth * i)) * 0.4),
            incidents: Math.floor(Math.max(0, baseStats.totalIncidents + (Math.max(0, incidentVariation * i))) * 0.3)
          },
          {
            department: 'HR',
            employeeCount: Math.floor((baseStats.totalEmployees + (employeeGrowth * i)) * 0.2),
            payrollRecords: Math.floor((baseStats.payrollRecords + (payrollGrowth * i)) * 0.2),
            incidents: Math.floor(Math.max(0, baseStats.totalIncidents + (Math.max(0, incidentVariation * i))) * 0.1)
          },
          {
            department: 'Sales',
            employeeCount: Math.floor((baseStats.totalEmployees + (employeeGrowth * i)) * 0.3),
            payrollRecords: Math.floor((baseStats.payrollRecords + (payrollGrowth * i)) * 0.3),
            incidents: Math.floor(Math.max(0, baseStats.totalIncidents + (Math.max(0, incidentVariation * i))) * 0.4)
          },
          {
            department: 'Marketing',
            employeeCount: Math.floor((baseStats.totalEmployees + (employeeGrowth * i)) * 0.1),
            payrollRecords: Math.floor((baseStats.payrollRecords + (payrollGrowth * i)) * 0.1),
            incidents: Math.floor(Math.max(0, baseStats.totalIncidents + (Math.max(0, incidentVariation * i))) * 0.2)
          }
        ]
      });

      await stats.save();
      console.log(`Created statistics for ${date.toISOString().split('T')[0]}`);
    }

    // Save current statistics
    await StatisticsService.saveCurrentStats();
    console.log('Saved current statistics');

    console.log('✅ Historical data seeded successfully!');
    console.log('📊 Dashboard will now show real percentage calculations based on historical data.');

  } catch (error) {
    console.error('❌ Error seeding data:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    process.exit(0);
  }
}

// Run the seeding function
seedHistoricalData();
