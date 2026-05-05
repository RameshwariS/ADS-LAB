const models = {
    classroom: require('../models/Classroom'),
    department: require('../models/Department'),
    course: require('../models/Course'),
    instructor: require('../models/Instructor'),
    section: require('../models/Section'),
    teaches: require('../models/Teaches'),
    student: require('../models/Student'),
    takes: require('../models/Takes'),
    advisor: require('../models/Advisor'),
    time_slot: require('../models/TimeSlot'),
    prereq: require('../models/Prereq')
};

exports.getReport = async (req, res) => {
    const { entity } = req.params;
    const { columns, filters, page = 1, limit = 10 } = req.query;

    const Model = models[entity];

    if (!Model) {
        return res.status(400).json({ error: 'Invalid entity for report' });
    }

    let selectClause = columns ? columns.split(',').join(' ') : '';
    let queryConditions = {};

    if (filters) {
        try {
            queryConditions = JSON.parse(filters);
        } catch (e) {
            return res.status(400).json({ error: 'Invalid filters format' });
        }
    }

    const offset = (page - 1) * limit;

    try {
        const result = await Model.find(queryConditions)
                                  .select(selectClause)
                                  .skip(offset)
                                  .limit(parseInt(limit))
                                  .lean();
                                  
        const count = await Model.countDocuments(queryConditions);

        res.json({
            data: result,
            total: count,
            page: parseInt(page),
            limit: parseInt(limit)
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.exportCsv = async (req, res) => {
    const { entity } = req.params;
    const Model = models[entity];

    if (!Model) {
        return res.status(400).json({ error: 'Invalid entity for exporting csv' });
    }

    try {
        const data = await Model.find({}).lean();
        if (data.length === 0) return res.send('');

        // Remove mongoose internal fields __v and _id from export if they exist
        const cleanData = data.map(doc => {
            const copy = { ...doc };
            delete copy.__v;
            delete copy._id;
            return copy;
        });

        if (cleanData.length === 0) return res.send('');

        const headers = Object.keys(cleanData[0]).join(',');
        const rows = cleanData.map(row => Object.values(row).map(v => `"${v}"`).join(','));
        const csv = [headers, ...rows].join('\n');

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=${entity}_report.csv`);
        res.status(200).send(csv);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
