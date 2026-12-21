const express = require("express");
const { signup } = require("../controllers/auth.controller");
const authRouther = express.Router();

authRouther.post('/register', signup)

module.exports = authRouther