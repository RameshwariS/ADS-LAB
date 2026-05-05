const db = require('../db');

exports.getAdminStats = async (req, res) => {
    try {
        const studentCount = await db.query('SELECT COUNT(*) FROM student');
        const instructorCount = await db.query('SELECT COUNT(*) FROM instructor');
        const courseCount = await db.query('SELECT COUNT(*) FROM course');
        const deptStats = await db.query('SELECT dept_name, COUNT(*) as count FROM student GROUP BY dept_name');

        res.json({
            totalStudents: parseInt(studentCount.rows[0].count),
            totalInstructors: parseInt(instructorCount.rows[0].count),
            totalCourses: parseInt(courseCount.rows[0].count),
            departmentStudentCount: deptStats.rows
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getInstructorDashboard = async (req, res) => {
    const instructorId = req.user.entity_id;
    try {
        const courses = await db.query(`
            SELECT c.course_id, c.title, s.sec_id, s.semester, s.year
            FROM teaches t
            JOIN section s ON t.course_id = s.course_id AND t.sec_id = s.sec_id AND t.semester = s.semester AND t.year = s.year
            JOIN course c ON s.course_id = c.course_id
            WHERE t.ID = $1
        `, [instructorId]);

        res.json({ assignedCourses: courses.rows });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getStudentDashboard = async (req, res) => {
    const studentId = req.user.entity_id;
    try {
        const enrolled = await db.query(`
            SELECT c.course_id, c.title, t.grade, s.semester, s.year
            FROM takes t
            JOIN section s ON t.course_id = s.course_id AND t.sec_id = s.sec_id AND t.semester = s.semester AND t.year = s.year
            JOIN course c ON s.course_id = c.course_id
            WHERE t.ID = $1
        `, [studentId]);

        const studentData = await db.query('SELECT tot_cred FROM student WHERE ID = $1', [studentId]);

        res.json({
            enrolledCourses: enrolled.rows,
            totalCredits: studentData.rows[0]?.tot_cred || 0
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getSectionStudents = async (req, res) => {
    const { course_id, sec_id, semester, year } = req.query;
    try {
        const students = await db.query(`
            SELECT s.ID, s.name, t.grade
            FROM takes t
            JOIN student s ON t.ID = s.ID
            WHERE t.course_id = $1 AND t.sec_id = $2 AND t.semester = $3 AND t.year = $4
        `, [course_id, sec_id, semester, year]);

        res.json(students.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.updateGrade = async (req, res) => {
    const { student_id, course_id, sec_id, semester, year, grade } = req.body;
    try {
        await db.query(`
            UPDATE takes
            SET grade = $1
            WHERE ID = $2 AND course_id = $3 AND sec_id = $4 AND semester = $5 AND year = $6
        `, [grade, student_id, course_id, sec_id, semester, year]);

        res.json({ message: 'Grade updated successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
