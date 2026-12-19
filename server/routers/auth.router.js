const express = require("express");

const { signup, login } = require("../controllers/auth.controller");
const upload = require("../utils/image");

const authRouter = express.Router();


authRouter.post('/signup', upload.single('pfps'), signup)
authRouter.post('/login', login)

module.exports = authRouter