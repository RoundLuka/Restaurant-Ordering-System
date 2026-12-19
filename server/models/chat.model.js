const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    sender: {
        type: mongoose.Types.ObjectId,
        ref: "User",
        required: true
    },
    group: {
        type: mongoose.Types.ObjectId,
        ref: "Group",
        required: [true, "Group is required"]
    },
    content: {
        type: String,
        required: [true, 'Content is required']
    }
}, {
    timestamps: true
})

const Message = mongoose.model("messages", messageSchema);

module.exports = Message;