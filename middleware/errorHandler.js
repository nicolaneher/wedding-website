const { logger } = require("./logger");


function errorHandler(err, req, res, next) {
    const status = err.statusCode || 500;

    if(err.statusCode >= 500) {
        logger.error({
            message: err.message,
            code: err.code,
            statusCode: err.statusCode,
            stack: err.stack,
            path: req.originalUrl,
            method: req.method,
            user: req.session?.user?.username || null
        });
    } else {
        logger.warn({
            message: err.message,
            code: err.code,
            statusCode: err.statusCode,
            stack: err.stack,
            path: req.originalUrl,
            method: req.method,
            user: req.session?.user?.username || null
        });
    }

    if(err.isOperational) {
        return res.status(err.statusCode).json({
            error: {
                message: err.message,
                code: err.code,
            }
        });
    }

    return res.status(500).json({
        message: 'Internal Server Error',
        code: 'INTERNAL_ERROR',
    });

}

module.exports = errorHandler;