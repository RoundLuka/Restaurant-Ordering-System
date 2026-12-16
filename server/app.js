"use strict";
// importing modules
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const morgan = require('morgan')

// importing routers
const menuRouter = require('./routers/menu.router');

// creating app
const app = express();

// load envrionmental variables into the process object
dotenv.config();

// middlewares
app.use(express.json())
app.use(cors());

// monitioring
app.use(morgan('dev'))

// activating routers
app.use('/api/menu', menuRouter)

app.get("/", (req, res, next) => {
    res.status(200).json({data: "Server running"});
});
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
    app.listen(process.env.PORT, () => console.log(`Server running on port ${process.env.PORT}`));
})
    .catch((err) => { console.log(err); });
