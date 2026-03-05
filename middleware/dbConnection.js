const pgp = require('pg-promise')();
require('dotenv').config();
const dbConfig = {
  host: process.env.dbHost,
  port: process.env.dbPort,
  database: process.env.dbName,
  user: process.env.dbUsername,
  password: process.env.dbPassword,
};

// const db = pgp('postgres://' + dbConfig.user + ':' + dbConfig.password + '@' + dbConfig.host + ':' + dbConfig.port + '/' + dbConfig.database);

const db = pgp(dbConfig)

function connectToDatabase() {
  return db.connect()
    .then(obj => {
      obj.done();
      console.log('Connected to the database successfully');
    })
    .catch(error => {
      console.error('Error connecting to the database:', error);
      throw error;
    });
}

function queryDatabase(query, params) {
  return db.any(query, params)
    .then(data => {
      return data;
    })
    .catch(error => {
      console.error('Error executing query: ', error);
      throw error;
    })
}

module.exports = {db, connectToDatabase, queryDatabase};