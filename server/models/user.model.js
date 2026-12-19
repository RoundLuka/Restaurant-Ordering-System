"use strict";
const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
        username: {
            type: String,
            required: [true, 'Username is required']
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
        },
        password: {
            type: String,
            required: [true, 'Password is required'],
        }, role: {
            type: "String",
            enum: ["Admin", "Employee", "Customer"],
            default: "Customer"
        }
    }, { timestamps: true }
);
const User = mongoose.model("users", userSchema);
module.exports = User;
