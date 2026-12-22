const express = require('express');
const router = express.Router();

const db = require('../config/db');
const { isAuthenticated, isAdmin } = require('../middleware/authMiddleware');

// GET: Retrieve the logged-in student's own record
router.get('/mine', isAuthenticated, (req, res) => {

    const studentId = req.session.user.student_id;

    if (!studentId) {
        return res.status(404).json({
            message: 'No student record is linked to this account.'
        });
    }

    const sql = 'SELECT * FROM students WHERE student_id = ?';

    db.query(sql, [studentId], (err, results) => {

        if (err) {
            console.error('Error retrieving student profile:', err);

            return res.status(500).json({
                message: 'Unable to retrieve student profile.'
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                message: 'Student record not found.'
            });
        }

        res.status(200).json(results[0]);

    });

});

// GET: Get all students
router.get('/', isAdmin, (req, res) => {
    const sql = 'SELECT * FROM students';

    db.query(sql, (err, results) => {
        if (err) {
            console.error('MySQL Error retrieving students:', err);

            return res.status(500).json({
                message: 'Error retrieving students',
                error: err.message
            });
        }

        res.status(200).json(results);
    });
});


// POST: Register a student
router.post('/', isAdmin, (req, res) => {
    const { first_name, last_name, email, department, year_of_study } = req.body;

    // Check required fields
    if (!first_name || !last_name || !email || !department || !year_of_study) {
        return res.status(400).json({
            message: 'All fields are required!'
        });
    }

    // Check email format
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
        return res.status(400).json({
            message: 'Please enter a valid email address!'
        });
    }

    // Check year of study
    if (!Number.isInteger(Number(year_of_study)) ||
        Number(year_of_study) < 1 ||
        Number(year_of_study) > 5) {

        return res.status(400).json({
            message: 'Year of study must be between 1 and 5!'
        });
    }

    // Check whether department exists
    const departmentSQL = `
        SELECT * FROM departments
        WHERE department_name = ?
    `;

    db.query(departmentSQL, [department], (err, results) => {

        if (err) {
            console.error('MySQL Department Error:', err);

            return res.status(500).json({
                message: 'Error checking department',
                error: err.message
            });
        }

        if (results.length === 0) {
            return res.status(400).json({
                message: 'Department does not exist!'
            });
        }

        // Register student after department validation
        const sql = `
            INSERT INTO students
            (first_name, last_name, email, department, year_of_study)
            VALUES (?, ?, ?, ?, ?)
        `;

        db.query(sql, [first_name, last_name, email, department, year_of_study], (err, results) => {

            if (err) {
                console.error('MySQL Registration Error:', err);

                // Handle duplicate email
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(409).json({
                        message: 'This email address is already registered. Please use another email.'
                    });
                }

                return res.status(500).json({
                    message: 'Error registering student',
                    error: err.message
                });
            }

            res.status(201).json({
                message: 'Student registered successfully!',
                student_id: results.insertId
            });
        });
    });
});


// PUT: Update student information
router.put('/:id', isAdmin, (req, res) => {

    const studentId = req.params.id;

    const { first_name, last_name, email, department, year_of_study } = req.body;

    // Check required fields
    if (!first_name || !last_name || !email || !department || !year_of_study) {
        return res.status(400).json({
            message: 'All fields are required!'
        });
    }

    // Check email format
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
        return res.status(400).json({
            message: 'Please enter a valid email address!'
        });
    }

    // Check year of study
    if (!Number.isInteger(Number(year_of_study)) ||
        Number(year_of_study) < 1 ||
        Number(year_of_study) > 5) {

        return res.status(400).json({
            message: 'Year of study must be between 1 and 5!'
        });
    }

    // Check whether department exists
    const departmentSQL = `
        SELECT * FROM departments
        WHERE department_name = ?
    `;

    db.query(departmentSQL, [department], (err, results) => {

        if (err) {
            return res.status(500).json({
                message: 'Error checking department',
                error: err.message
            });
        }

        if (results.length === 0) {
            return res.status(400).json({
                message: 'Department does not exist!'
            });
        }

        // Update student
        const sql = `
            UPDATE students
            SET first_name = ?,
                last_name = ?,
                email = ?,
                department = ?,
                year_of_study = ?
            WHERE student_id = ?
        `;

        db.query(sql, [first_name, last_name, email, department, year_of_study, studentId], (err, results) => {

            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(409).json({
                        message: 'This email address is already registered.'
                    });
                }

                return res.status(500).json({
                    message: 'Error updating student',
                    error: err.message
                });
            }

            if (results.affectedRows === 0) {
                return res.status(404).json({
                    message: 'Student not found'
                });
            }

            res.status(200).json({
                message: 'Student updated successfully!'
            });
        });
    });
});


// DELETE: Delete a student
router.delete('/:id', isAdmin, (req, res) => {
    const studentId = req.params.id;

    const sql = 'DELETE FROM students WHERE student_id = ?';

    db.query(sql, [studentId], (err, results) => {

        if (err) {
            console.error('MySQL Delete Error:', err);

            return res.status(500).json({
                message: 'Error deleting student',
                error: err.message
            });
        }

        if (results.affectedRows === 0) {
            return res.status(404).json({
                message: 'Student not found'
            });
        }

        res.status(200).json({
            message: 'Student deleted successfully!'
        });
    });
});

module.exports = router;