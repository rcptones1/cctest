const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ReportTemplate = sequelize.define('ReportTemplate', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  propertyType: {
    type: DataTypes.ENUM('commercial', 'industrial', 'residential'),
    allowNull: false
  },
  reportType: {
    type: DataTypes.ENUM('market_analysis', 'property_listing', 'comparative_analysis', 'weekly_market'),
    allowNull: false
  },
  htmlTemplate: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  dataSchema: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: {}
  },
  thumbnailUrl: {
    type: DataTypes.STRING,
    allowNull: true
  },
  isDefault: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'Users',
      key: 'id'
    }
  }
}, {
  timestamps: true
});

module.exports = ReportTemplate;
