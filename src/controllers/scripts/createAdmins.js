require('dotenv').config();

const bcrypt = require('bcrypt');
const db = require('../../config/db');

async function createAdmin() {
    try {
        const email = 'admin@arsiuniversity.edu.et';

        // Change this to your own strong password
        const password = process.env.ADMIN_PASSWORD;

if (!password) {
    throw new Error("ADMIN_PASSWORD is missing from .env");
}

        // Check whether admin already exists
        const [existing] = await db.promise().query(
            'SELECT user_id FROM users WHERE email = ?',
            [email]
        );

        if (existing.length > 0) {
            console.log('Administrator account already exists.');
            return;
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 12);

        // Create administrator account
        await db.promise().query(
            `INSERT INTO users
            (student_id, email, password_hash, role)
            VALUES (?, ?, ?, ?)`,
            [null, email, passwordHash, 'admin']
        );

        console.log('Administrator account created successfully!');
        console.log('Email:', email);

    } catch (error) {
        console.error('Error creating administrator:', error);
    } finally {
        db.end();
    }
}

createAdmin();