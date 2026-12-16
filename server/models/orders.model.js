"use strict";
const mongoose = require('mongoose');
const orderSchema = new mongoose.Schema({
    status: {
        type: "String",
        enum: ["Awaiting Approval", "Pending", "Completed"],
        default: "Awaiting Approval"
    },
    items: {
        type: [{
                name: { type: String, required: true },
                quantity: { type: Number, required: true }
            }]
    }
}, { timestamps: true });
const Orders = mongoose.model("orders", orderSchema);
module.exports = Orders;
