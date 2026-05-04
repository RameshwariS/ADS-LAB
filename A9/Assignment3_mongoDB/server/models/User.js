const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password_hash: { type: String, required: true },
    role: { type: String, enum: ['Admin', 'Instructor', 'Student'], required: true },
    entity_id: { type: String }, // References Instructor.ID or Student.ID depending on role
    created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
