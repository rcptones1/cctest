const sequelize = require('../config/database');
const User = require('./User');
const Contact = require('./Contact');
const EmailTemplate = require('./EmailTemplate');
const Campaign = require('./Campaign');
const CampaignRecipient = require('./CampaignRecipient');
const Report = require('./Report');
const ReportTemplate = require('./ReportTemplate');

// Define associations
User.hasMany(Contact, { foreignKey: 'userId', onDelete: 'CASCADE' });
Contact.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(EmailTemplate, { foreignKey: 'userId', onDelete: 'CASCADE' });
EmailTemplate.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(Campaign, { foreignKey: 'userId', onDelete: 'CASCADE' });
Campaign.belongsTo(User, { foreignKey: 'userId' });

EmailTemplate.hasMany(Campaign, { foreignKey: 'templateId' });
Campaign.belongsTo(EmailTemplate, { foreignKey: 'templateId' });

Campaign.hasMany(CampaignRecipient, { foreignKey: 'campaignId', onDelete: 'CASCADE' });
CampaignRecipient.belongsTo(Campaign, { foreignKey: 'campaignId' });

Contact.hasMany(CampaignRecipient, { foreignKey: 'contactId', onDelete: 'CASCADE' });
CampaignRecipient.belongsTo(Contact, { foreignKey: 'contactId' });

User.hasMany(Report, { foreignKey: 'userId', onDelete: 'CASCADE' });
Report.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(ReportTemplate, { foreignKey: 'userId', onDelete: 'SET NULL' });
ReportTemplate.belongsTo(User, { foreignKey: 'userId' });

module.exports = {
  sequelize,
  User,
  Contact,
  EmailTemplate,
  Campaign,
  CampaignRecipient,
  Report,
  ReportTemplate
};
