/**
 * Field Model - Person 1: Data Layer
 * Dynamic fields configuration per category
 */

import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Field = sequelize.define('Field', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  field_id: {
    type: DataTypes.STRING(255),
    primaryKey: false
  },
  category_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  label: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  required: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'field_definitions',
  timestamps: true,
  indexes: [{ fields: ['category_id'] }]
});

Field.associate = (models) => {
  try {
    // Future category model
    console.log('✅ Field model ready for associations');
  } catch (error) {
    console.error('❌ Field associate error:', error);
  }
};

export default Field;

