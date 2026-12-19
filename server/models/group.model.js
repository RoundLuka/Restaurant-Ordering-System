const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Group chat title is required'],
        default: 'Untitled'
    },
    founder: {
        type: mongoose.Types.ObjectId,
        ref: "User",
        required: true
    },
    members: [
        {
            type: mongoose.Types.ObjectId,
            ref: "User",
        }
    ]
}, {
    timestamps: true
});

const Group = mongoose.model('Groups', groupSchema);

module.exports = Group;