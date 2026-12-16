"use strict";
const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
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
}, { timestamps: true });
const Users = mongoose.model("users", userSchema);
module.exports = User;
