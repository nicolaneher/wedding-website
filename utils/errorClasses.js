class AppError extends Error {
    constructor({message = 'Internal Server Error', statusCode = 500, code = 'INTERNAL_ERROR'} = {}) {
        super(message);

        this.statusCode = statusCode;
        this.code = code;
        this.isOperational = true;

        Error.captureStackTrace(this, this.constructor);
    }
}

class UnauthenticatedError extends AppError {
    constructor({message = "Unauthenticated", code = "UNAUTHENTICATED"}) {
        super({message: message, statusCode: 401, code: code});
    }
}

class UnauthorizedError extends AppError {
    constructor({message = "Unauthorized", code = "UNAUTHORIZED"}) {
        super({message: message, statusCode: 401, code: code});
    }
}

class NotFoundError extends AppError {
    constructor({message = "Not Found", code = "NOT_FOUND"}) {
        super({message: message, statusCode: 404, code: code});
    }
}

class BadRequestError extends AppError {
    constructor({message = "Bad Request", code = "BAD_REQUEST"}) {
        super({message: message, statusCode: 400, code: code});
    }
}

class UnsupportedMediaTypeError extends AppError {
    constructor({message = "Unsupported Media Type", code = "UNSUPPORTED_MEDIA_TYPE"}) {
        super({message: message, statusCode: 415, code: code});
    }
}

module.exports = { AppError, UnauthenticatedError, UnauthorizedError, NotFoundError, BadRequestError, UnsupportedMediaTypeError }