const mongoose = require('mongoose');

const prereqSchema = new mongoose.Schema({
    course_id: { type: String, ref: 'Course', required: true },
    prereq_id: { type: String, ref: 'Course', required: true }
});

prereqSchema.index({ course_id: 1, prereq_id: 1 }, { unique: true });

module.exports = mongoose.model('Prereq', prereqSchema);
