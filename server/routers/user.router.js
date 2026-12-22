const express = require("express");
const { register, login, verify, resendVerification, getCurrentUser, getSocketToken, logout } = require("../controllers/auth.controller");
const protect = require('../middleware/protect.middleware');
const userRouter = express.Router();

userRouter.post('/register', register)
userRouter.post('/login', login)
userRouter.post('/verify', verify)
userRouter.post('/resend-verification', resendVerification)
userRouter.get('/me', protect, getCurrentUser)
userRouter.get('/socket-token', protect, getSocketToken)
userRouter.post('/logout', logout)

module.exports = userRouter
