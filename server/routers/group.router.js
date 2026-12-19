const express = require('express');

const {createGroup, deleteGroup, joinGroup, getUserGroups} = require('../controllers/group.controller');

const protect = require('../middleware/protect.middleware');

const groupRouter = express.Router();

groupRouter.post('/', protect, createGroup)
groupRouter.delete('/:id', protect, deleteGroup)
groupRouter.post('/join/:id', protect, joinGroup)
groupRouter.get('/', protect, getUserGroups)

module.exports = groupRouter;