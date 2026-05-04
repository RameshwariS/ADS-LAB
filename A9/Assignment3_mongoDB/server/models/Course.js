const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
    course_id: { type: String, required: true, unique: true },
    title: { type: String },
    dept_name: { type: String, ref: 'Department' },
    credits: { type: Number, min: 0 }
});

module.exports = mongoose.model('Course', courseSchema);
