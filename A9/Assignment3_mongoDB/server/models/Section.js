const mongoose = require('mongoose');

const sectionSchema = new mongoose.Schema({
    course_id: { type: String, ref: 'Course', required: true },
    sec_id: { type: String, required: true },
    semester: { type: String, enum: ['Fall', 'Winter', 'Spring', 'Summer'], required: true },
    year: { type: Number, required: true, min: 1701, max: 2099 },
    building: { type: String },
    room_number: { type: String },
    time_slot_id: { type: String }
});

sectionSchema.index({ course_id: 1, sec_id: 1, semester: 1, year: 1 }, { unique: true });

module.exports = mongoose.model('Section', sectionSchema);
