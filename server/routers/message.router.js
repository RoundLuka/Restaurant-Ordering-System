const express = require('express');
const { sendMessage, deleteMessage } = require('../controllers/chat.controller');
const protect = require('../middleware/protect.middleware');

const messageRouter = express.Router();

messageRouter.post('/:id', protect, sendMessage);
messageRouter.delete('/:id', protect, deleteMessage);

module.exports = messageRouter;