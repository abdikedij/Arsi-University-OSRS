const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);

require('dotenv').config();

const db = require('./src/config/db');
const studentRoutes = require('./src/routes/studentRoutes');
const authRoutes = require('./src/routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

if (!process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET is missing');
}

// Database configuration
function getDatabaseConfig() {
    if (process.env.MYSQL_URL) {
        const url = new URL(process.env.MYSQL_URL);

        return {
            host: url.hostname,
            port: Number(url.port),
            user: decodeURIComponent(url.username),
            password: decodeURIComponent(url.password),
            database: url.pathname.slice(1),
            allowPublicKeyRetrieval: true
        };
    }

    return {
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    };
}

app.set('trust proxy', 1);

// Request logging
app.use((req, res, next) => {
    console.log(req.method, req.url);
    next();
});

app.use(express.json());
app.use(express.static('public'));

// CORS configuration
app.use(cors({
    origin: [
        'http://127.0.0.1:5500',
        'https://arsi-university-osrs-production.up.railway.app'
    ],
    credentials: true
}));

// MySQL session storage
const sessionStore = new MySQLStore(getDatabaseConfig());

app.use(session({
    name: 'osrs.sid',
    secret: process.env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: 'auto',
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60
    }
}));

// Application routes
app.use('/api/students', studentRoutes);
app.use('/api/auth', authRoutes);

app.get('/', (req, res) => {
    res.send('Arsi University Online Student Registration System API is running!');
});

// Create and migrate users table
async function setupUsersTable() {
    await db.promise().query(`
        CREATE TABLE IF NOT EXISTS users (
            user_id INT AUTO_INCREMENT PRIMARY KEY,
            student_id INT NULL,
            email VARCHAR(255) NULL UNIQUE,
            password_hash VARCHAR(255) NULL,
            role ENUM('admin', 'student') NOT NULL DEFAULT 'student',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            UNIQUE KEY unique_student_id (student_id)
        )
    `);

    let [columns] = await db.promise().query(
        'SHOW COLUMNS FROM users'
    );

    let columnNames = columns.map(column => column.Field);

    // Preserve existing IDs
    if (columnNames.includes('id') && !columnNames.includes('user_id')) {
        await db.promise().query(`
            ALTER TABLE users
            CHANGE COLUMN id user_id
            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT
        `);
    }

    // Add missing columns
    const requiredColumns = {
        student_id: 'INT NULL',
        email: 'VARCHAR(255) NULL UNIQUE',
        password_hash: 'VARCHAR(255) NULL',
        role: "ENUM('admin', 'student') NOT NULL DEFAULT 'student'",
        created_at: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP'
    };

    for (const [name, definition] of Object.entries(requiredColumns)) {

        [columns] = await db.promise().query(
            'SHOW COLUMNS FROM users'
        );

        columnNames = columns.map(column => column.Field);

        if (!columnNames.includes(name)) {
            await db.promise().query(
                `ALTER TABLE users ADD COLUMN ${name} ${definition}`
            );
        }
    }

    [columns] = await db.promise().query(
        'SHOW COLUMNS FROM users'
    );

    console.log(
        'Users table migration completed successfully!',
        columns.map(column => column.Field)
    );
}

// Start server
async function startServer() {
    try {
        await setupUsersTable();
        // Create administrator account if it does not exist
const adminEmail = 'admin@arsiuniversity.edu.et';
const adminPassword = process.env.ADMIN_PASSWORD;

if (!adminPassword) {
    throw new Error('ADMIN_PASSWORD is missing from Railway variables');
}

const [existingAdmin] = await db.promise().query(
    'SELECT user_id FROM users WHERE email = ?',
    [adminEmail]
);

if (existingAdmin.length === 0) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);

    await db.promise().query(
        `INSERT INTO users
        (student_id, email, password_hash, role)
        VALUES (?, ?, ?, ?)`,
        [null, adminEmail, passwordHash, 'admin']
    );

    console.log('Administrator account created successfully!');
} else {
    console.log('Administrator account already exists.');
}

        await sessionStore.onReady();

        console.log('MySQL session store connected successfully!');

        app.listen(PORT, '0.0.0.0', () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error('Server startup failed:', error);
        process.exit(1);
    }
}

startServer();