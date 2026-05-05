const Student = require('../models/Student');
const Instructor = require('../models/Instructor');
const Course = require('../models/Course');
const Teaches = require('../models/Teaches');
const Takes = require('../models/Takes');

exports.getAdminStats = async (req, res) => {
    try {
        const studentCount = await Student.countDocuments();
        const instructorCount = await Instructor.countDocuments();
        const courseCount = await Course.countDocuments();
        
        const deptStats = await Student.aggregate([
            { $group: { _id: '$dept_name', count: { $sum: 1 } } },
            { $project: { dept_name: '$_id', count: 1, _id: 0 } }
        ]);

        res.json({
            totalStudents: studentCount,
            totalInstructors: instructorCount,
            totalCourses: courseCount,
            departmentStudentCount: deptStats
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getInstructorDashboard = async (req, res) => {
    const instructorId = req.user.entity_id;
    try {
        const teaches = await Teaches.find({ ID: instructorId }).populate('course_id').lean();
        
        const courses = teaches.map(t => ({
            course_id: t.course_id.course_id,
            title: t.course_id.title,
            sec_id: t.sec_id,
            semester: t.semester,
            year: t.year
        }));

        res.json({ assignedCourses: courses });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getStudentDashboard = async (req, res) => {
    const studentId = req.user.entity_id;
    try {
        const takes = await Takes.find({ ID: studentId }).populate('course_id').lean();
        
        const enrolled = takes.map(t => ({
            course_id: t.course_id.course_id,
            title: t.course_id.title,
            grade: t.grade,
            semester: t.semester,
            year: t.year
        }));

        const studentData = await Student.findOne({ ID: studentId });

        res.json({
            enrolledCourses: enrolled,
            totalCredits: studentData?.tot_cred || 0
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getSectionStudents = async (req, res) => {
    const { course_id, sec_id, semester, year } = req.query;
    try {
        const takes = await Takes.find({ course_id, sec_id, semester, year }).populate('ID', 'ID name').lean();
        
        const students = takes.map(t => ({
            ID: t.ID.ID,
            name: t.ID.name,
            grade: t.grade
        }));

        res.json(students);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.updateGrade = async (req, res) => {
    const { student_id, course_id, sec_id, semester, year, grade } = req.body;
    try {
        await Takes.updateOne(
            { ID: student_id, course_id, sec_id, semester, year },
            { $set: { grade } }
        );

        res.json({ message: 'Grade updated successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
