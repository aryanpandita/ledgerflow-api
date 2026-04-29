const express = require('express');


const router = express.Router();

const User = require('../models/user.model');
const { userRegisterController, userLoginController, userLogoutController } = require('../controllers/auth.controller.js');

/*@route POST /api/auth/register*/
router.post("/register", userRegisterController)

/*@route POST /api/auth/login*/
router.post("/login", userLoginController)

/**
 * - @route POST /api/auth/logout
 * - @desc Logout a user
 * - @access Private
 */
router.post("/logout", userLogoutController)






module.exports = router;