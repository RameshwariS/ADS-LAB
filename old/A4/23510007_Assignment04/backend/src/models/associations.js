const User = require('./User');
const Question = require('./Question');
const Option = require('./Option');
const Exam = require('./Exam');

// User - Question (One-to-Many)
User.hasMany(Question, { foreignKey: 'createdBy' });
Question.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

// Question - Option (One-to-Many)
Question.hasMany(Option, { foreignKey: 'questionId', as: 'options', onDelete: 'CASCADE' });
Option.belongsTo(Question, { foreignKey: 'questionId' });

// User - Exam (One-to-Many)
User.hasMany(Exam, { foreignKey: 'createdBy' });
Exam.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

// Exam - Question (Many-to-Many via ExamQuestions)
const ExamQuestion = require('../config/db').sequelize.define('ExamQuestion', {}, { timestamps: false });

Exam.belongsToMany(Question, { through: ExamQuestion });
Question.belongsToMany(Exam, { through: ExamQuestion });

module.exports = { User, Question, Option, Exam, ExamQuestion };

// Sequelize is a Node.js ORM (Object-Relational Mapper) for SQL databases.