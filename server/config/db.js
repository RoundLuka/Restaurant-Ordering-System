const mongoose = require('mongoose');

const connectDB = () => {
    try {
        mongoose.connect(process.env.MONGO_URI)
        console.log("Connected to MONGO DB")
    } catch {
        console.log("Couldn't connecto database")
    }
}

module.exports = connectDB