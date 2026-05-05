const fs = require('fs');
const path = require('path');
const { pool } = require('./db');

async function initDb() {
    const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    const seed = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8');

    try {
        console.log('Initializing schema...');
        await pool.query(schema);
        console.log('Seeding data...');
        await pool.query(seed);
        console.log('Database initialized and seeded successfully.');
    } catch (err) {
        console.error('Error initializing database:', err);
    } finally {
        await pool.end();
    }
}

initDb();
