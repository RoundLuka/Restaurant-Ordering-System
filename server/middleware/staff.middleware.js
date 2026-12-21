const jwt = require('jsonwebtoken')

const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');

const checkEmployee = catchAsync(async (req, res, next) => {
    if (req.user.Role === "Employee") {
        next()
    }
    return next(new AppError(400, "Unauthorized"))
});

module.exports = checkEmployee;