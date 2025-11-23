const sql = require('mssql');
require('dotenv').config();

const dbConfig = {
    user: process.env.DB_USER || 'sa',
    password: process.env.DB_PASSWORD || 'Raju@1982',
    server: process.env.DB_SERVER || '10.10.9.55',
    database: process.env.DB_NAME || 'ksplhrm',
    options: {
        encrypt: false, // Set true for secure connections
        trustServerCertificate: true, // If SSL is self-signed
        enableArithAbort: true,
    },
   
};

module.exports = dbConfig;
