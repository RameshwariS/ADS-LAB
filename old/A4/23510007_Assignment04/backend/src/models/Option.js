const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Option = sequelize.define('Option', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  optionText: {
    type: DataTypes.STRING,
    allowNull: false
  },
  isCorrect: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  questionId: {
    type: DataTypes.UUID,
    allowNull: false
  }
}, {
  timestamps: false
});

module.exports = Option;
