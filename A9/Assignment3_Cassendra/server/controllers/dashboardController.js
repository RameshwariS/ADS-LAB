const db = require('../db');

exports.getAdminStats = async (req, res) => {
    try {
        const students = await db.execute('SELECT dept_name FROM student', [], { prepare: true });
        const instructors = await db.execute('SELECT * FROM instructor', [], { prepare: true });
        const courses = await db.execute('SELECT * FROM course', [], { prepare: true });

        // Aggregate department stats in memory (since Cassandra lacks full GROUP BY)
        const deptStatsMap = {};
        for (let row of students.rows) {
            const dept = row.dept_name || 'Unknown';
            deptStatsMap[dept] = (deptStatsMap[dept] || 0) + 1;
        }

        const departmentStudentCount = Object.keys(deptStatsMap).map(dept => ({
            dept_name: dept,
            count: deptStatsMap[dept]
        }));

        res.json({
            totalStudents: students.rowLength,
            totalInstructors: instructors.rowLength,
            totalCourses: courses.rowLength,
            departmentStudentCount
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getInstructorDashboard = async (req, res) => {
    const instructorId = req.user.entity_id;
    try {
        const teachesResult = await db.execute(`
            SELECT course_id, sec_id, semester, year FROM teaches WHERE "ID" = ?
        `, [instructorId], { prepare: true });

        const assignedCourses = [];
        for (let row of teachesResult.rows) {
            const courseResult = await db.execute('SELECT title FROM course WHERE course_id = ?', [row.course_id], { prepare: true });
            
            assignedCourses.push({
                course_id: row.course_id,
                title: courseResult.rows[0] ? courseResult.rows[0].title : 'Unknown Title',
                sec_id: row.sec_id,
                semester: row.semester,
                year: row.year
            });
        }

        res.json({ assignedCourses });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getStudentDashboard = async (req, res) => {
    const studentId = req.user.entity_id;
    try {
        const takesResult = await db.execute(`
            SELECT course_id, sec_id, semester, year, grade FROM takes WHERE "ID" = ?
        `, [studentId], { prepare: true });

        const enrolledCourses = [];
        for (let row of takesResult.rows) {
            const courseResult = await db.execute('SELECT title FROM course WHERE course_id = ?', [row.course_id], { prepare: true });
            
            enrolledCourses.push({
                course_id: row.course_id,
                title: courseResult.rows[0] ? courseResult.rows[0].title : 'Unknown Title',
                grade: row.grade,
                semester: row.semester,
                year: row.year
            });
        }

        const studentData = await db.execute('SELECT tot_cred FROM student WHERE "ID" = ?', [studentId], { prepare: true });

        res.json({
            enrolledCourses,
            totalCredits: studentData.rows[0] ? studentData.rows[0].tot_cred : 0
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getSectionStudents = async (req, res) => {
    const { course_id, sec_id, semester, year } = req.query;
    try {
        const takesResult = await db.execute(`
            SELECT "ID", grade FROM takes WHERE course_id = ? AND sec_id = ? AND semester = ? AND year = ? ALLOW FILTERING
        `, [course_id, sec_id, semester, parseInt(year)], { prepare: true });

        const students = [];
        for (let row of takesResult.rows) {
            const studentResult = await db.execute('SELECT name FROM student WHERE "ID" = ?', [row.ID], { prepare: true });
            students.push({
                ID: row.ID,
                name: studentResult.rows[0] ? studentResult.rows[0].name : 'Unknown',
                grade: row.grade
            });
        }

        res.json(students);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.updateGrade = async (req, res) => {
    const { student_id, course_id, sec_id, semester, year, grade } = req.body;
    try {
        await db.execute(`
            UPDATE takes SET grade = ? WHERE "ID" = ? AND course_id = ? AND sec_id = ? AND semester = ? AND year = ?
        `, [grade, student_id, course_id, sec_id, semester, parseInt(year)], { prepare: true });

        res.json({ message: 'Grade updated successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
