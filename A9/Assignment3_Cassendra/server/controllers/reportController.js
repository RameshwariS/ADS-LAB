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
            const conditions = Object.keys(parsedFilters).map((key) => {
                values.push(parsedFilters[key]);
                return `${key} = ?`;
            });
            if (conditions.length > 0) {
                query += ` WHERE ${conditions.join(' AND ')}`;
            }
        } catch (e) {
            return res.status(400).json({ error: 'Invalid filters format' });
        }
    }

    query += ` LIMIT ${limit} ALLOW FILTERING`;

    try {
        const result = await db.execute(query, values, { prepare: true });
        
        // Count in Cassandra without a tight where clause is slow and doesn't support ALLOW FILTERING well
        // We will just return the fetched length since pagination is largely unsupported in simple CQL
        res.json({
            data: result.rows,
            total: result.rowLength,
            page: parseInt(page),
            limit: parseInt(limit)
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.exportCsv = async (req, res) => {
    const { entity } = req.params;
    try {
        const result = await db.execute(`SELECT * FROM ${entity} LIMIT 10000`, [], { prepare: true });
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
