const cassandra = require('cassandra-driver');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const host = process.env.CASSANDRA_HOST || '127.0.0.1';
const port = Number(process.env.CASSANDRA_PORT || 9042);
const datacenter = process.env.CASSANDRA_DATACENTER || 'datacenter1';
const username = process.env.CASSANDRA_USER || 'cassandra';
const password = process.env.CASSANDRA_PASSWORD || 'cassandra';

const client = new cassandra.Client({
  contactPoints: [host],
  localDataCenter: datacenter,
  protocolOptions: {
      port
  },
  keyspace: 'university_db',
  credentials: {
      username,
      password
  }
});

client.connect()
  .then(() => console.log('Cassandra connection SUCCESS to university_db'))
  .catch(err => {
      console.log('Keyspace might not exist yet or connection failed. Details:', err.message);
  });

module.exports = client;
