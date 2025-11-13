const cron = require('node-cron');
const { Op } = require('sequelize');
const { Report, Campaign } = require('../models');
const { sendCampaign } = require('./emailService');

// Run every hour to check for scheduled tasks
const startScheduler = () => {
  console.log('Starting scheduler service...');

  // Check for scheduled campaigns every minute
  cron.schedule('* * * * *', async () => {
    try {
      const now = new Date();
      const campaigns = await Campaign.findAll({
        where: {
          status: 'scheduled',
          scheduledAt: {
            [Op.lte]: now
          }
        }
      });

      for (const campaign of campaigns) {
        console.log(`Sending scheduled campaign: ${campaign.name}`);
        await campaign.update({ status: 'sending' });
        await sendCampaign(campaign.id);
      }
    } catch (error) {
      console.error('Scheduled campaign check error:', error);
    }
  });

  // Check for scheduled reports every day at midnight
  cron.schedule('0 0 * * *', async () => {
    try {
      const now = new Date();
      const reports = await Report.findAll({
        where: {
          isScheduled: true,
          nextScheduledDate: {
            [Op.lte]: now
          }
        }
      });

      for (const report of reports) {
        console.log(`Generating scheduled report: ${report.title}`);

        try {
          // Generate report logic here (similar to reportController)
          await report.update({ status: 'generating' });

          // Update next scheduled date
          const nextDate = calculateNextDate(report.scheduleFrequency);
          await report.update({
            nextScheduledDate: nextDate,
            status: 'completed'
          });
        } catch (error) {
          console.error(`Failed to generate report ${report.id}:`, error);
          await report.update({ status: 'failed' });
        }
      }
    } catch (error) {
      console.error('Scheduled report check error:', error);
    }
  });

  console.log('Scheduler service started successfully');
};

function calculateNextDate(frequency) {
  const now = new Date();
  switch (frequency) {
    case 'weekly':
      return new Date(now.setDate(now.getDate() + 7));
    case 'biweekly':
      return new Date(now.setDate(now.getDate() + 14));
    case 'monthly':
      return new Date(now.setMonth(now.getMonth() + 1));
    default:
      return null;
  }
}

module.exports = { startScheduler };
