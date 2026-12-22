const express = require('express');
const cors = require('cors');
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

app.use((req, res, next) => {
    console.log(req.method, req.url);
    next();
});

app.use(express.json());
app.use(express.static('public'));

app.use(cors({
    origin: [
        'http://127.0.0.1:5500',
        'https://arsi-university-osrs-production.up.railway.app'
    ],
    credentials: true
}));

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

app.use('/api/students', studentRoutes);
app.use('/api/auth', authRoutes);

app.get('/', (req, res) => {
    res.send('Arsi University Online Student Registration System API is running!');
});

// Create the users table automatically if it does not exist
async function startServer() {
    try {
        await db.promise().query(`
            CREATE TABLE IF NOT EXISTS users (
                user_id INT AUTO_INCREMENT PRIMARY KEY,
                student_id INT NULL,
                email VARCHAR(255) NOT NULL UNIQUE,
                password_hash VARCHAR(255) NOT NULL,
                role ENUM('admin', 'student') NOT NULL DEFAULT 'student',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE KEY unique_student_id (student_id)
            )
        `);

        console.log('Users table checked successfully!');
        const [columns] = await db.promise().query('SHOW COLUMNS FROM users');
       console.log('Current users table columns:', columns.map(c => c.Field));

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