const express = require('express');
const { sendMessage, getMessages, deleteMessage } = require('../controllers/chat.controller');
const protect = require('../middleware/protect.middleware');

const messageRouter = express.Router();

messageRouter.get('/', protect, getMessages);
messageRouter.post('/', protect, sendMessage);
messageRouter.delete('/:id', protect, deleteMessage);

module.exports = messageRouter;
