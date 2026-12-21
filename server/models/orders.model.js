"use strict";
const mongoose = require('mongoose');
const orderSchema = new mongoose.Schema({
    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required: true
    },
    status: {
        type: String,
        enum: ["Awaiting Approval", "Pending", "Completed", "Rejected"],
        default: "Awaiting Approval"
    },
    items: {
        type: [{
            product: { type: mongoose.Schema.Types.ObjectId, ref: "food", required: true },
            name: { type: String, required: true },
            quantity: { type: Number, required: true, min: 1 },
            unitPrice: { type: Number, required: true, min: 0 }
        }]
    },
    total: {
        type: Number,
        required: true,
        min: 0
    }
}, { timestamps: true });
const Orders = mongoose.model("orders", orderSchema);
module.exports = Orders;
