// Check whether the user is logged in
const isAuthenticated = (req, res, next) => {

    if (req.session && req.session.user) {
        return next();
    }

    return res.status(401).json({
        message: 'Please log in to access this resource.'
    });
};


// Check whether the user is an administrator
const isAdmin = (req, res, next) => {

    if (!req.session || !req.session.user) {
        return res.status(401).json({
            message: 'Please log in first.'
        });
    }

    if (req.session.user.role !== 'admin') {
        return res.status(403).json({
            message: 'Access denied. Administrators only.'
        });
    }

    next();
};


module.exports = {
    isAuthenticated,
    isAdmin
};