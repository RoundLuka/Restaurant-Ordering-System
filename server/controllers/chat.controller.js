const Message = require("../models/chat.model");
const Group = require("../models/group.model");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");


const sendMessage = catchAsync(async (req, res, next) => {
    const { id } = req.params;
    const { message } = req.body;

    if (!message || message.trim() === "") {
        return next(new AppError(400, "Message content can't be empty"))
    }

    const group = await Group.findById(id);

    if(!group) {
        return next(new AppError(400, "Such group doesn't even exist!"))
    }

    if(!group.members.some((memberId) => memberId.equals(req.user._id))) {
        return next(new AppError(401, "You don't have permission to chat here!"))
    }

    const newMessage = await Message.create({sender: req.user._id, group: id, content: message});

    res.status(200).json({
        status: 'success',
        message: "Message sent succesfuly!",
        message: newMessage
    })
});

const deleteMessage = catchAsync(async (req, res, next) => {
    const { id } = req.params;

    const message = await Message.findById(id);

    if(!message) {
        return next(new AppError(404, "message you are trying to delete couldn't be found!"));
    };

    await Message.findByIdAndDelete(id);

    res.status(200).json({
        status: 'success',
        message: "Message deleted successfully"
    })
})

module.exports = {
    sendMessage,
    deleteMessage
}