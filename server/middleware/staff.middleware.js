const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');

const checkEmployee = catchAsync(async (req, res, next) => {
    if (req.user && ["Employee", "Admin"].includes(req.user.role)) {
        return next();
    }
    return next(new AppError(403, "Employee or administrator access is required"));
});

module.exports = checkEmployee;