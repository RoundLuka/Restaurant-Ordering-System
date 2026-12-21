const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');

const checkAdmin = catchAsync(async (req, res, next) => {
    if (req.user && req.user.role === "Admin") {
        return next();
    }
    return next(new AppError(403, "Administrator access is required"));
});

module.exports = checkAdmin;