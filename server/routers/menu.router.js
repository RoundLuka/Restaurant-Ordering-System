const express = require('express');
const menuRouter = express.Router();
const { displayMenu } = require("../controllers/menu.controller")

menuRouter.get('/', displayMenu)

module.exports = menuRouter;