const express = require('express');
const cors = require('cors');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);

require('dotenv').config();

const studentRoutes = require('./src/routes/studentRoutes');
const authRoutes = require('./src/routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Check session secret
if (!process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET is missing from .env');
}

// Request logging
app.use((req, res, next) => {
    console.log(req.method, req.url);
    next();
});

// Middleware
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
const sessionStore = new MySQLStore({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

// Session configuration
app.use(session({
    name: 'osrs.sid',
    secret: process.env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60
    }
}));

// API routes
app.use('/api/students', studentRoutes);
app.use('/api/auth', authRoutes);

// Home route
app.get('/', (req, res) => {
    res.send('Arsi University Online Student Registration System API is running!');
});

// Start server after session storage is ready
sessionStore.onReady()
    .then(() => {
        console.log('MySQL session store connected successfully!');

       app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});
    })
    .catch(error => {
        console.error('Session store connection failed:', error);
    });