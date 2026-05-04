const mongoose = require('mongoose');

const takesSchema = new mongoose.Schema({
    ID: { type: String, ref: 'Student', required: true },
    course_id: { type: String, ref: 'Course', required: true },
    sec_id: { type: String, required: true },
    semester: { type: String, required: true },
    year: { type: Number, required: true },
    grade: { type: String }
});

takesSchema.index({ ID: 1, course_id: 1, sec_id: 1, semester: 1, year: 1 }, { unique: true });

module.exports = mongoose.model('Takes', takesSchema);
