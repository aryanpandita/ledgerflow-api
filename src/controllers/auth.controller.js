const userModel = require('../models/user.model.js');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const emailService = require('../services/email.service.js');
const tokenBlackListModel = require('../models/blackList.model.js');

/** 
    * - @route POST /api/auth/register
    * - @desc Register a new user
    * - @access Public
*/

async function userRegisterController(req, res) {
    const { email, name, password } = req.body;

    if(!email || !name || !password) {
        return res.status(400).json({ message: 'All fields are required' });
    }
    
    const isExists = await userModel.findOne({ email: email });

    if(isExists) {
        return res.status(422).json({ 
            message: 'Email already exists',
            status: "failed"});
    }
    const user = await userModel.create({
        email,
        name,
        password
    });

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '3d' });

    res.cookie('token', token)
    res.status(201).json({ 
        user: {
            _id: user._id,
            email: user.email,
            name: user.name
        },
        token,
        message: 'User registered successfully' });
}

/**
 * - @route POST /api/auth/login
 * - @desc Login a user
 * - @access Public
 */

async function userLoginController(req, res) {
    const { email, password } = req.body;

    if(!email || !password) {
        return res.status(400).json({ message: 'All fields are required' });
    }

    const user = await userModel.findOne({ email: email }).select('+password');

    if(!user) {
        return res.status(401).json({ message: 'INVALID email or password' });
    }

    const isValidPassword = await user.comparePassword(password);

    if(!isValidPassword) {
        return res.status(401).json({ message: 'INVALID email or password' });
    }
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '3d' });

    res.cookie('token', token)
    res.status(200).json({ 
        user: {
            _id: user._id,
            email: user.email,
            name: user.name
        },
        token,
        message: 'User logged in successfully' });

    await emailService.sendRegisterationEmail(user.email, user.name);
}

/**
 * - @route POST /api/auth/logout
 * - @desc Logout a user
 * - @access Private
 */

async function userLogoutController(req, res) {
    const token = req.cookies.token || req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(400).json({ message: 'No token provided' });
    }
    res.clearCookie('token');

    await tokenBlackListModel.create({ token: token });
    res.status(200).json({ message: 'User logged out successfully' });
}


module.exports = {
    userRegisterController,
    userLoginController,
    userLogoutController
};