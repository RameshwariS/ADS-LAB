const db = require('../db');

exports.getReport = async (req, res) => {
    const { entity } = req.params;
    const { columns, filters, page = 1, limit = 10 } = req.query;

    // Basic validation for table names
    const validEntities = [
        'classroom', 'department', 'course', 'instructor', 'section',
        'teaches', 'student', 'takes', 'advisor', 'time_slot', 'prereq'
    ];

    if (!validEntities.includes(entity)) {
        return res.status(400).json({ error: 'Invalid entity for report' });
    }

    let selectClause = columns ? columns.split(',').join(', ') : '*';
    let query = `SELECT ${selectClause} FROM ${entity}`;
    let values = [];

    // Dynamic Filter handling (e.g., filters={"dept_name":"Comp. Sci."})
    if (filters) {
        try {
            const parsedFilters = JSON.parse(filters);
            const conditions = Object.keys(parsedFilters).map((key, index) => {
                values.push(parsedFilters[key]);
                return `${key} = $${index + 1}`;
            });
            if (conditions.length > 0) {
                query += ` WHERE ${conditions.join(' AND ')}`;
            }
        } catch (e) {
            return res.status(400).json({ error: 'Invalid filters format' });
        }
    }

    // Pagination
    const offset = (page - 1) * limit;
    query += ` LIMIT ${limit} OFFSET ${offset}`;

    try {
        const result = await db.query(query, values);
        const countResult = await db.query(`SELECT COUNT(*) FROM ${entity}`);

        res.json({
            data: result.rows,
            total: parseInt(countResult.rows[0].count),
            page: parseInt(page),
            limit: parseInt(limit)
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.exportCsv = async (req, res) => {
    const { entity } = req.params;
    // Implementation would fetch all data and format as CSV
    // For simplicity, we just return the JSON data and expect frontend to handle CSV conversion
    // or we can implement a basic CSV string builder here.
    try {
        const result = await db.query(`SELECT * FROM ${entity}`);
        const data = result.rows;
        if (data.length === 0) return res.send('');

        const headers = Object.keys(data[0]).join(',');
        const rows = data.map(row => Object.values(row).map(v => `"${v}"`).join(','));
        const csv = [headers, ...rows].join('\n');

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=${entity}_report.csv`);
        res.status(200).send(csv);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
