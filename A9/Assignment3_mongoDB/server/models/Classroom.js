const mongoose = require('mongoose');

const classroomSchema = new mongoose.Schema({
    building: { type: String, required: true },
    room_number: { type: String, required: true },
    capacity: { type: Number, min: 0 }
});

classroomSchema.index({ building: 1, room_number: 1 }, { unique: true });

module.exports = mongoose.model('Classroom', classroomSchema);
