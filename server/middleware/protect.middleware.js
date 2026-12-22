const jwt = require('jsonwebtoken')

const User = require("../models/user.model");
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');

const protect = catchAsync(async (req, res, next) => {
    const { authToken } = req.cookies;

    if (!authToken) {
        return next(new AppError(401, "Please log in first"))
    }

    let payload;

    try {
        payload = jwt.verify(authToken, process.env.JWT_SECRET);
    } catch (err) {
        return next(new AppError(401, "Token is invalid or expired"));
    }
    
    if(!payload) {
        return res.status(401).json({
            status: "fail",
            message: "Token is either incorrect or expired"
        })
    }
    
    const user = await User.findById(payload.id)
    if (!user) {
        return next(new AppError(401, 'Token is invalid or expired'));
    }

    req.user = user;
    req.userId = user.id
    next();
});

module.exports = protect;
