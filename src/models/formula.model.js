/**
 * Formula Model - Person 1: Data Layer
 * Dynamic calculation formulas per project
 */

import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Formula = sequelize.define('Formula', {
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
  formula_id: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  expression: {
    type: DataTypes.TEXT,
    allowNull: false
  }
}, {
  tableName: 'formulas',
  timestamps: true,
  indexes: [{ fields: ['project_id', 'formula_id'] }]
});

Formula.associate = (models) => {
  try {
    Formula.belongsTo(models.Project, { foreignKey: 'project_id' });
    console.log('✅ Formula associations set');
  } catch (error) {
    console.error('❌ Formula associate error:', error);
  }
};

export default Formula;

