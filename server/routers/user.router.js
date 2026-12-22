const express = require("express");
const { register, login, verify, resendVerification } = require("../controllers/auth.controller");
const userRouter = express.Router();

userRouter.post('/register', register)
userRouter.post('/login', login)
userRouter.post('/verify', verify)
userRouter.post('/resend-verification', resendVerification)

module.exports = userRouter
