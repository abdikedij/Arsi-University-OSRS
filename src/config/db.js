const mysql = require('mysql2');

let db;

if (process.env.MYSQL_URL) {
    const url = new URL(process.env.MYSQL_URL);

    db = mysql.createConnection({
        host: url.hostname,
        port: Number(url.port),
        user: decodeURIComponent(url.username),
        password: decodeURIComponent(url.password),
        database: url.pathname.slice(1),
        allowPublicKeyRetrieval: true
    });
} else {
    db = mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });
}

db.connect(err => {
    if (err) {
        console.error('Database connection failed:', err.message);
    } else {
        console.log('MySQL Database connected successfully!');
    }
});

module.exports = db;