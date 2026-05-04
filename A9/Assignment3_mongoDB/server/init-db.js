const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const User = require('./models/User');
const Department = require('./models/Department');
const Course = require('./models/Course');
const Instructor = require('./models/Instructor');
const Student = require('./models/Student');
const Section = require('./models/Section');
const Classroom = require('./models/Classroom');
const Teaches = require('./models/Teaches');
const Takes = require('./models/Takes');
const Advisor = require('./models/Advisor');
const TimeSlot = require('./models/TimeSlot');
const Prereq = require('./models/Prereq');

const initDb = async () => {
    try {
        const uri = 'mongodb://127.0.0.1:27017/university_db';
        console.log('Connecting to URI:', uri);
        await mongoose.connect(uri);
        console.log('Connected to MongoDB');

        console.log('Clearing old data...');
        const models = [User, Department, Course, Instructor, Student, Section, Classroom, Teaches, Takes, Advisor, TimeSlot, Prereq];
        for (const Model of models) {
            await Model.deleteMany({});
        }

        console.log('Seeding Classrooms...');
        await Classroom.insertMany([
            { building: 'Packard', room_number: '101', capacity: 500 },
            { building: 'Painter', room_number: '514', capacity: 10 },
            { building: 'Taylor', room_number: '3128', capacity: 70 },
            { building: 'Watson', room_number: '100', capacity: 30 },
            { building: 'Watson', room_number: '120', capacity: 50 }
        ]);

        console.log('Seeding Departments...');
        await Department.insertMany([
            { dept_name: 'Biology', building: 'Watson', budget: 90000 },
            { dept_name: 'Comp. Sci.', building: 'Taylor', budget: 100000 },
            { dept_name: 'Elec. Eng.', building: 'Taylor', budget: 85000 },
            { dept_name: 'Finance', building: 'Painter', budget: 120000 },
            { dept_name: 'History', building: 'Painter', budget: 50000 },
            { dept_name: 'Music', building: 'Packard', budget: 80000 },
            { dept_name: 'Physics', building: 'Watson', budget: 70000 }
        ]);

        console.log('Seeding Courses...');
        await Course.insertMany([
            { course_id: 'BIO-101', title: 'Intro. to Biology', dept_name: 'Biology', credits: 4 },
            { course_id: 'BIO-301', title: 'Genetics', dept_name: 'Biology', credits: 4 },
            { course_id: 'BIO-399', title: 'Computational Biology', dept_name: 'Biology', credits: 3 },
            { course_id: 'CS-101', title: 'Intro. to Computer Science', dept_name: 'Comp. Sci.', credits: 4 },
            { course_id: 'CS-190', title: 'Game Design', dept_name: 'Comp. Sci.', credits: 4 },
            { course_id: 'CS-315', title: 'Robotics', dept_name: 'Comp. Sci.', credits: 3 },
            { course_id: 'CS-319', title: 'Image Processing', dept_name: 'Comp. Sci.', credits: 3 },
            { course_id: 'CS-347', title: 'Database System Concepts', dept_name: 'Comp. Sci.', credits: 3 },
            { course_id: 'EE-181', title: 'Intro. to Digital Systems', dept_name: 'Elec. Eng.', credits: 3 },
            { course_id: 'FIN-201', title: 'Investment Banking', dept_name: 'Finance', credits: 3 },
            { course_id: 'HIS-351', title: 'World History', dept_name: 'History', credits: 3 },
            { course_id: 'MU-199', title: 'Music Video Production', dept_name: 'Music', credits: 3 },
            { course_id: 'PHY-101', title: 'Physical Principles', dept_name: 'Physics', credits: 4 }
        ]);

        console.log('Seeding Instructors...');
        const instructors = [
            { ID: '10101', name: 'Srinivasan', dept_name: 'Comp. Sci.', salary: 65000 },
            { ID: '12121', name: 'Wu', dept_name: 'Finance', salary: 90000 },
            { ID: '15151', name: 'Mozart', dept_name: 'Music', salary: 40000 },
            { ID: '22222', name: 'Einstein', dept_name: 'Physics', salary: 95000 },
            { ID: '32343', name: 'El Said', dept_name: 'History', salary: 60000 },
            { ID: '33456', name: 'Gold', dept_name: 'Physics', salary: 87000 },
            { ID: '45565', name: 'Katz', dept_name: 'Comp. Sci.', salary: 75000 },
            { ID: '58583', name: 'Califieri', dept_name: 'History', salary: 62000 },
            { ID: '76543', name: 'Singh', dept_name: 'Comp. Sci.', salary: 80000 },
            { ID: '76766', name: 'Crick', dept_name: 'Biology', salary: 72000 },
            { ID: '83821', name: 'Brandt', dept_name: 'Comp. Sci.', salary: 92000 },
            { ID: '98345', name: 'Kim', dept_name: 'Elec. Eng.', salary: 80000 }
        ];
        await Instructor.insertMany(instructors);

        console.log('Seeding Students...');
        const students = [
            { ID: '00128', name: 'Zhang', dept_name: 'Comp. Sci.', tot_cred: 102 },
            { ID: '12345', name: 'Shankar', dept_name: 'Comp. Sci.', tot_cred: 32 },
            { ID: '19991', name: 'Brandt', dept_name: 'History', tot_cred: 80 },
            { ID: '23121', name: 'Chavez', dept_name: 'Finance', tot_cred: 110 },
            { ID: '44553', name: 'Peltier', dept_name: 'Physics', tot_cred: 56 },
            { ID: '45678', name: 'Levy', dept_name: 'Physics', tot_cred: 46 },
            { ID: '54321', name: 'Williams', dept_name: 'Comp. Sci.', tot_cred: 54 },
            { ID: '55739', name: 'Sanchez', dept_name: 'Music', tot_cred: 38 },
            { ID: '70557', name: 'Snow', dept_name: 'Physics', tot_cred: 0 },
            { ID: '76543', name: 'Brown', dept_name: 'Comp. Sci.', tot_cred: 58 },
            { ID: '76653', name: 'Aoi', dept_name: 'Elec. Eng.', tot_cred: 60 },
            { ID: '98765', name: 'Bourier', dept_name: 'Comp. Sci.', tot_cred: 98 },
            { ID: '98988', name: 'Tanaka', dept_name: 'Biology', tot_cred: 120 }
        ];
        await Student.insertMany(students);

        console.log('Seeding Users...');
        const userHash = '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y'; // 'password123'
        
        const users = [
            { username: 'admin', password_hash: userHash, role: 'Admin' },
            // Instructors
            ...instructors.map(i => ({ username: i.name.toLowerCase(), password_hash: userHash, role: 'Instructor', entity_id: i.ID })),
            // Students
            ...students.map(s => ({ username: s.name.toLowerCase() === 'brandt' ? 'brandt_s' : s.name.toLowerCase(), password_hash: userHash, role: 'Student', entity_id: s.ID }))
        ];
        // Fix brandt instructor username since student and instructor have same name
        const brandtInstructor = users.find(u => u.entity_id === '83821' && u.role === 'Instructor');
        if (brandtInstructor) brandtInstructor.username = 'brandt_i';

        await User.insertMany(users);

        console.log('Seeding Sections...');
        await Section.insertMany([
            { course_id: 'CS-101', sec_id: '1', semester: 'Fall', year: 2024, building: 'Taylor', room_number: '3128', time_slot_id: 'A' },
            { course_id: 'CS-347', sec_id: '1', semester: 'Fall', year: 2024, building: 'Taylor', room_number: '3128', time_slot_id: 'B' },
            { course_id: 'PHY-101', sec_id: '1', semester: 'Fall', year: 2024, building: 'Watson', room_number: '100', time_slot_id: 'C' }
        ]);

        console.log('Seeding Teaches & Takes...');
        await Teaches.insertMany([
            { ID: '10101', course_id: 'CS-101', sec_id: '1', semester: 'Fall', year: 2024 },
            { ID: '10101', course_id: 'CS-347', sec_id: '1', semester: 'Fall', year: 2024 },
            { ID: '22222', course_id: 'PHY-101', sec_id: '1', semester: 'Fall', year: 2024 }
        ]);

        await Takes.insertMany([
            { ID: '00128', course_id: 'CS-101', sec_id: '1', semester: 'Fall', year: 2024, grade: 'A' },
            { ID: '00128', course_id: 'CS-347', sec_id: '1', semester: 'Fall', year: 2024, grade: 'A-' },
            { ID: '54321', course_id: 'CS-101', sec_id: '1', semester: 'Fall', year: 2024, grade: 'B+' }
        ]);

        console.log('Seeding completed successfully!');
        process.exit(0);
    } catch (err) {
        require('fs').writeFileSync('debug.json', JSON.stringify({ message: err.message, stack: err.stack }));
        console.error('Error seeding data...');
        process.exit(1);
    }
};

initDb();
