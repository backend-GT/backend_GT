/**
 * ProjectDetail Model - Person 1: Data Layer
 * Stores dynamic project inputs as key-value pairs
 */

import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const ProjectDetail = sequelize.define('ProjectDetail', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  project_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'projects',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  values: {
    type: DataTypes.JSONB,
    defaultValue: {}
  },
  results: {
    type: DataTypes.JSONB,
    defaultValue: null
  }
}, {
  tableName: 'project_details',
  timestamps: true,
  indexes: [
    { fields: ['project_id'] }
  ]
});

ProjectDetail.associate = (models) => {
  try {
    ProjectDetail.belongsTo(models.Project, { foreignKey: 'project_id' });
    console.log('✅ ProjectDetail associations set');
  } catch (error) {
    console.error('❌ ProjectDetail associate error:', error);
  }
};

export default ProjectDetail;

