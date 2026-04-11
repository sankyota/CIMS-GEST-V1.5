
require('dotenv').config();
const mysql = require('mysql2');

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT || 3306,
    timezone: '-05:00', // UTC-5 (Perú)
    dateStrings: true   
});

db.connect((err) => {
    if (err) {
        console.error('❌ Error conectando a la BD:', err);
        return;
    }
    console.log('✅ Conectado a la base de datos:', process.env.DB_NAME);
        db.query("SET time_zone = '-05:00'");
});

module.exports = db;