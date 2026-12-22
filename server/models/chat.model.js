const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    sender: {
        type: mongoose.Types.ObjectId,
        ref: "users",
        required: true
    },
    customer: {
        type: mongoose.Types.ObjectId,
        ref: "users",
        required: [true, "Customer is required"]
    },
    content: {
        type: String,
        required: [true, 'Content is required'],
        trim: true,
        maxlength: [2000, "Message can't be longer than 2000 characters"]
    }
}, {
    timestamps: true
})

const Message = mongoose.model("messages", messageSchema);

module.exports = Message;
