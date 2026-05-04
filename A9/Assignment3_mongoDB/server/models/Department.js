const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema({
    dept_name: { type: String, required: true, unique: true },
    building: { type: String },
    budget: { type: Number, min: 0 }
});

module.exports = mongoose.model('Department', departmentSchema);
