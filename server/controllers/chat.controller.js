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

    const messageData = {
        sender: req.user._id,
        customer: customer._id,
        content: message.trim()
    };

    const createdMessage = await Message.create(messageData);
    const newMessage = await Message.findById(createdMessage._id)
        .populate('sender', 'username role');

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

const getSupportThreads = catchAsync(async (req, res, next) => {
    if (req.user.role === 'Customer') {
        return next(new AppError(403, 'Staff access is required'));
    }

    const userCollection = User.collection.name;
    const threads = await Message.aggregate([
        {
            $sort: {
                createdAt: -1
            }
        },
        {
            $group: {
                _id: '$customer',
                lastMessage: {
                    $first: '$$ROOT'
                }
            }
        },
        {
            $lookup: {
                from: userCollection,
                localField: '_id',
                foreignField: '_id',
                as: 'customer'
            }
        },
        {
            $unwind: '$customer'
        },
        {
            $lookup: {
                from: userCollection,
                localField: 'lastMessage.sender',
                foreignField: '_id',
                as: 'sender'
            }
        },
        {
            $unwind: '$sender'
        },
        {
            $project: {
                customer: {
                    _id: '$customer._id',
                    username: '$customer.username',
                    email: '$customer.email'
                },
                lastMessage: {
                    _id: '$lastMessage._id',
                    content: '$lastMessage.content',
                    createdAt: '$lastMessage.createdAt',
                    sender: {
                        _id: '$sender._id',
                        username: '$sender.username',
                        role: '$sender.role'
                    }
                }
            }
        },
        {
            $sort: {
                'lastMessage.createdAt': -1
            }
        }
    ]);

    res.status(200).json({
        status: 'success',
        threads
    });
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
    getSupportThreads,
    deleteMessage
}
