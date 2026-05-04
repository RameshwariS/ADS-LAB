const mongoose = require('mongoose');

const advisorSchema = new mongoose.Schema({
    s_id: { type: String, ref: 'Student', required: true, unique: true },
    i_id: { type: String, ref: 'Instructor' }
});

module.exports = mongoose.model('Advisor', advisorSchema);
