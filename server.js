const express = require('express');
const cors = require('cors');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);

require('dotenv').config();

const studentRoutes = require('./src/routes/studentRoutes');
const authRoutes = require('./src/routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

if (!process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET is missing');
}

// Parse Railway MySQL connection URL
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

app.use('/api/students', studentRoutes);
app.use('/api/auth', authRoutes);

app.get('/', (req, res) => {
    res.send('Arsi University Online Student Registration System API is running!');
});

sessionStore.onReady()
    .then(() => {
        console.log('MySQL session store connected successfully!');

        app.listen(PORT, '0.0.0.0', () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch(error => {
        console.error('Session store connection failed:', error);
        process.exit(1);
    });