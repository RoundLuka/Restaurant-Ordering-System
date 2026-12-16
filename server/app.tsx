// importing modules
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

const app = express();

// load envrionmental variables into the process object
dotenv.config()

app.use(cors);

app.get("/", (req, res, next) => {
    res.status(200).end("Server running")
})

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        app.listen(process.env.PORT, () => console.log(`Server running on port ${process.env.PORT}`))
    })
    .catch((err) => {console.log(err)})