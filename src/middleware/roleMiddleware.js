exports.requireRole = (...roles) => {
    return (req, res, next) => {
        // Pseudo check, assume req.user is set after authentication
        if (!req.user || !req.user.role) {
            return res.status(401).json({ success: false, message: 'Not authenticated' });
        }
        
        if (!roles.includes(req.user.role.name)) {
            return res.status(403).json({ success: false, message: 'Access denied: insufficient permissions' });
        }
        
        next();
    };
};
