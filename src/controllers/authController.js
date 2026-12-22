const bcrypt = require('bcrypt');
const db = require('../config/db');

// Register a new student account
const register = async (req, res) => {
    try {
        const email = req.body.email?.trim().toLowerCase();
        const password = req.body.password;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Email and password are required.'
            });
        }

        if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
            return res.status(400).json({
                message: 'Password must be at least 8 characters and no more than 72 bytes.'
            });
        }

        // Find an existing student record using the registered email
        const [students] = await db.promise().query(
            'SELECT student_id FROM students WHERE email = ?',
            [email]
        );

        if (students.length === 0) {
            return res.status(404).json({
                message: 'No student registration found with this email.'
            });
        }

        const studentId = students[0].student_id;

        // Check whether this student already has an account
        const [existingUsers] = await db.promise().query(
            'SELECT user_id FROM users WHERE email = ? OR student_id = ?',
            [email, studentId]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                message: 'An account already exists for this student.'
            });
        }

        // Hash the password
        const passwordHash = await bcrypt.hash(password, 12);

        // Create the student account
        await db.promise().query(
            `INSERT INTO users (student_id, email, password_hash, role)
             VALUES (?, ?, ?, 'student')`,
            [studentId, email, passwordHash]
        );

        return res.status(201).json({
            message: 'Student account created successfully!'
        });

    } catch (error) {
        console.error('Registration error:', error);

        return res.status(500).json({
            message: 'Unable to create student account.'
        });
    }
};


// Login an existing user
const login = async (req, res) => {
    try {
        const email = req.body.email?.trim().toLowerCase();
        const password = req.body.password;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Email and password are required.'
            });
        }

        const [users] = await db.promise().query(
            `SELECT user_id, student_id, email, password_hash, role
             FROM users
             WHERE email = ?`,
            [email]
        );

        if (users.length === 0) {
            return res.status(401).json({
                message: 'Invalid email or password.'
            });
        }

        const user = users[0];

        const passwordMatch = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: 'Invalid email or password.'
            });
        }

        // Regenerate session after successful login
        req.session.regenerate((error) => {

            if (error) {
                console.error('Session error:', error);

                return res.status(500).json({
                    message: 'Unable to create session.'
                });
            }

            req.session.user = {
                user_id: user.user_id,
                student_id: user.student_id,
                email: user.email,
                role: user.role
            };

            // Save session before responding
            req.session.save((saveError) => {

                if (saveError) {
                    console.error('Session save error:', saveError);

                    return res.status(500).json({
                        message: 'Unable to save login session.'
                    });
                }

                return res.status(200).json({
                    message: 'Login successful!',
                    user: req.session.user
                });

            });

        });

    } catch (error) {
        console.error('Login error:', error);

        return res.status(500).json({
            message: 'Error during login.'
        });
    }
};


// Logout the current user
const logout = (req, res) => {

    req.session.destroy((error) => {

        if (error) {
            console.error('Logout error:', error);

            return res.status(500).json({
                message: 'Unable to logout.'
            });
        }

        res.clearCookie('connect.sid');

        return res.status(200).json({
            message: 'Logout successful!'
        });

    });

};


module.exports = {
    register,
    login,
    logout
};