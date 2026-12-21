const jwt = require('jsonwebtoken')

const User = require("../models/user.model");
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');

const protect = catchAsync(async (req, res, next) => {
    const { authToken } = req.cookies;

    if (!authToken) {
        return next(new AppError(400, "Auth cookie is required!"))
    }

    const payload = jwt.verify(authToken, process.env.JWT_SECRET);
    
    if(!payload) {
        return res.status(400).json({
            status: "fail",
            message: "Token is either incorrect or expired"
        })
    }
    
    const user = await User.findById(payload.id)
    if (!user) {
        return next(new AppError(400, 'Token is invalid or expired'));
    }

    req.user = user;
    req.userId = user.id
    next();
});

module.exports = protect;