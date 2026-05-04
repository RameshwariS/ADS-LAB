const mongoose = require('mongoose');

const instructorSchema = new mongoose.Schema({
    ID: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    dept_name: { type: String, ref: 'Department' },
    salary: { type: Number, min: 29000 }
});

module.exports = mongoose.model('Instructor', instructorSchema);
