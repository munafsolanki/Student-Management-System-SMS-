const admin = (req, res, next) => {
    if (req.user && (req.user.role === 'Admin' || req.user.role === 'HOD')) {
        next();
    } else {
        res.status(403).json({ message: 'Not authorized as an admin or HOD' });
    }
};

module.exports = admin;
