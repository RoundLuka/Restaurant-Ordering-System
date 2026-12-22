const Message = require("../models/chat.model");
const User = require("../models/user.model");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");
const mongoose = require('mongoose');


const sendMessage = catchAsync(async (req, res, next) => {
    const { message, customerId } = req.body;

    if (typeof message !== 'string' || message.trim() === "") {
        return next(new AppError(400, "Message content can't be empty"))
    }

    if (message.trim().length > 2000) {
        return next(new AppError(400, "Message can't be longer than 2000 characters"))
    }

    let customer = req.user;

    if (req.user.role !== 'Customer') {
        if (!customerId || !mongoose.Types.ObjectId.isValid(customerId)) {
            return next(new AppError(400, "A valid customer ID is required"))
        }

        customer = await User.findById(customerId);

        if (!customer || customer.role !== 'Customer') {
            return next(new AppError(404, "Customer not found"))
        }
    }

    const newMessage = await Message.create({sender: req.user._id, customer: customer._id, content: message.trim()});

    const io = req.app.get('io');
    if (io) io.to(`support:${customer._id}`).emit('support:message', newMessage);

    res.status(200).json({
        status: 'success',
        message: "Message sent succesfuly!",
        data: newMessage
    })
});

const getMessages = catchAsync(async (req, res, next) => {
    let customerId = req.user._id;

    if (req.user.role !== 'Customer') {
        customerId = req.query.customerId;

        if (!customerId || !mongoose.Types.ObjectId.isValid(customerId)) {
            return next(new AppError(400, "A valid customer ID is required"))
        }

        const customer = await User.findById(customerId);
        if (!customer || customer.role !== 'Customer') {
            return next(new AppError(404, "Customer not found"))
        }
    }

    const messages = await Message.find({customer: customerId})
        .populate('sender', 'username role')
        .sort({createdAt: 1});

    res.status(200).json({
        status: 'success',
        messages
    })
});

const deleteMessage = catchAsync(async (req, res, next) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return next(new AppError(400, "Invalid message ID"));
    }

    const message = await Message.findById(id);

    if(!message) {
        return next(new AppError(404, "message you are trying to delete couldn't be found!"));
    };

    if (req.user.role === 'Customer' && !message.sender.equals(req.user._id)) {
        return next(new AppError(403, "You can only delete your own messages"));
    }

    await Message.findByIdAndDelete(id);

    const io = req.app.get('io');
    if (io) io.to(`support:${message.customer}`).emit('support:message-deleted', id);

    res.status(200).json({
        status: 'success',
        message: "Message deleted successfully"
    })
})

module.exports = {
    sendMessage,
    getMessages,
    deleteMessage
}
