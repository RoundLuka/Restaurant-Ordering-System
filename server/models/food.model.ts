const mongoose = require('mongoose');

const foodSchema = mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    category: {
        type: String,
    },
    price: {
        type: Number,
        required: true
    },
    inStock: {
        type: Boolean
    }
}, {timestamps: true})

const Food = mongoose.model("food", foodSchema);

module.exports = Food