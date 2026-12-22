const globalErrorHandler = (err, req, res, next) => {
    err.statusCode = err.statusCode || 500;
    err.status = err.status || 'error';

    console.log(err.message)
    if (err.code === 11000) {
        return res.status(409).json({
            status: 'fail',
            message: 'A record with the same details already exists'
        })
    }

    if (err.isOperational || process.env.NODE_ENV === 'dev') {
        res.status(err.statusCode).json({
            status: err.status,
            message: err.message,
        });
    } else {
        res.status(err.statusCode).json({
            status: err.status,
            message: 'Server error',
        })
    }
};

module.exports = globalErrorHandler;
