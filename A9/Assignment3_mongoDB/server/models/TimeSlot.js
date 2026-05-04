const mongoose = require('mongoose');

const timeSlotSchema = new mongoose.Schema({
    time_slot_id: { type: String, required: true },
    day: { type: String, required: true },
    start_hr: { type: Number, min: 0, max: 23 },
    start_min: { type: Number, min: 0, max: 59 },
    end_hr: { type: Number, min: 0, max: 23 },
    end_min: { type: Number, min: 0, max: 59 }
});

timeSlotSchema.index({ time_slot_id: 1, day: 1, start_hr: 1, start_min: 1 }, { unique: true });

module.exports = mongoose.model('TimeSlot', timeSlotSchema);
