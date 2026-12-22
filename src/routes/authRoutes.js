const express = require('express');
const router = express.Router();

const {
    register,
    login,
    logout
} = require('../controllers/authController');
const { route } = require('./studentRoutes');

//User Registration
router.post('/register', register);

//User Login
router.post('/login', login);

//User Logout
router.post('/logout', logout);
// Check currently logged-in user
router.get('/me', (req, res) => {

    if (!req.session || !req.session.user) {
        return res.status(401).json({
            message: 'Not authenticated.'
        });
    }

    res.status(200).json({
        user: req.session.user
    });

});

module.exports = router;