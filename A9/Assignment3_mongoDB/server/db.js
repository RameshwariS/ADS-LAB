const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const connectDB = async () => {
    try {
        const uri = 'mongodb://127.0.0.1:27017/university_db';
        await mongoose.connect(uri);
        console.log('MongoDB connection SUCCESS');
    } catch (error) {
        console.error('MongoDB connection FAIL');
        console.error(error);
        process.exit(1);
    }
};

module.exports = connectDB;
