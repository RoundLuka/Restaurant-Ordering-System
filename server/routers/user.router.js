const express = require("express");

const { signup, login } = require("../controllers/auth.controller");

const userRouter = express.Router();

userRouter.post('/register', signup)
userRouter.post('/login', login)

module.exports = userRouter