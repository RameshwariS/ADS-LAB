export const environment = {
  production: false,

  // Neo4j connection settings
  // Default port for Bolt protocol: 7687
  neo4jUri: 'bolt://localhost:7687',
  neo4jUser: 'neo4j',
  // Leave blank to enter your local Neo4j password in the browser when prompted.
  neo4jPassword: '',
  neo4jDatabase: 'neo4j',
};
