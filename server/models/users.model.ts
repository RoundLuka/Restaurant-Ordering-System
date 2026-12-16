const mongoose = require('mongoose');

const userSchema = mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    }, role: {
        type: "String",
        enum: ["Admin", "Employee", "Customer"],
        default: "Customer"
    }
}, {timestamps: true})

const Users = mongoose.model("users", userSchema);

module.exports = User;