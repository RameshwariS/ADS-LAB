const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
    ID: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    dept_name: { type: String, ref: 'Department' },
    tot_cred: { type: Number, default: 0, min: 0 }
});

module.exports = mongoose.model('Student', studentSchema);
