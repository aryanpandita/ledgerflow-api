const userModel = require('../models/user.model');
const jwt = require('jsonwebtoken');
const tokenBlackListModel = require('../models/blackList.model.js');




async function authMiddleware(req, res, next) {

    const token = req.cookies?.token || req.headers('Authorization')?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ message: 'Authentication token is missing' });
    }
    const isBlacklistedToken = await tokenBlackListModel.findOne({ token: token });
    if (isBlacklistedToken) {
        return res.status(401).json({ message: 'Token has been blacklisted. Please log in again.' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await userModel.findById(decoded.userId);
        if (!user) {
            return res.status(401).json({ message: 'User not found' });
        }
        req.user = user;
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Invalid authentication token' });
    }
}

async function authSystemUserMiddleware(req, res, next) {
    const token = req.cookies?.token || req.headers('Authorization')?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ message: 'Authentication token is missing' });
    }

    const isBlacklistedToken = await tokenBlackListModel.findOne({ token: token });
    if (isBlacklistedToken) {
        return res.status(401).json({ message: 'Token has been blacklisted. Please log in again.' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await userModel.findById(decoded.userId).select('+systemUser');
        if (!user) {
            return res.status(401).json({ message: 'User not found' });
        }
        if (!user.systemUser) {
            return res.status(403).json({ message: 'Access denied. Only system users can perform this action.' });
        }
        req.user = user;
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Invalid authentication token' });
    }
}

module.exports = {
    authMiddleware,
    authSystemUserMiddleware
};