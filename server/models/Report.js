const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Report = sequelize.define('Report', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  propertyType: {
    type: DataTypes.ENUM('commercial', 'industrial', 'residential'),
    allowNull: false
  },
  reportType: {
    type: DataTypes.ENUM('market_analysis', 'property_listing', 'comparative_analysis', 'weekly_market'),
    allowNull: false
  },
  data: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: {}
  },
  htmlContent: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  pdfUrl: {
    type: DataTypes.STRING,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('draft', 'generating', 'completed', 'failed'),
    defaultValue: 'draft'
  },
  isScheduled: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  scheduleFrequency: {
    type: DataTypes.ENUM('weekly', 'biweekly', 'monthly'),
    allowNull: true
  },
  nextScheduledDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  brandingSettings: {
    type: DataTypes.JSONB,
    defaultValue: {},
    allowNull: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    }
  }
}, {
  timestamps: true
});

module.exports = Report;
