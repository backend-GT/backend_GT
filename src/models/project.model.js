/**
 * Project Model - Person 1: Data Layer
 * Core project entity with JSON inputs/results
 */

import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Project = sequelize.define('Project', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: { notEmpty: true }
  },
  type: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: { notEmpty: true }
  },
  inputs: {
    type: DataTypes.JSON,
    allowNull: true
  },
  results: {
    type: DataTypes.JSON,
    allowNull: true
  }
}, {
  tableName: 'projects',
  timestamps: true,
  indexes: [{ fields: ['type'] }]
});

Project.associate = (models) => {
  try {
    Project.hasMany(models.ProjectDetail, { foreignKey: 'project_id' });
    Project.hasMany(models.Formula, { foreignKey: 'project_id' });
    console.log('✅ Project associations set');
  } catch (error) {
    console.error('❌ Project associate error:', error);
  }
};

export default Project;

