import logger from "../config/logger.js"
import ResponseFormatter from "../utils/responseFormatter.js"

const errorHandler = (err, req, res, next) => {
    let statusCode = req.statusCode || 500;
    let message = err.message || "Internal server error";
    let errors = err.errors || null;

    logger.error("Error occurred:", {
        message: err.message,
        statusCode,
        stack: err.stack,
        path: req.path,
        method: req.method,
    });

    if(err.name === "ValidationError") {
        statusCode = 400;
        message = "Validation Error";
        errors = Object.values(err.errors).map(e => e.message);
    } else if(err.name === 'MongoServerError' && err.code === 11000) {
        statusCode = 400;
        message = "Duplicate key error";
        errors = Object.keys(err.keyValue).map(key => `${key} already exists`);
    } else if(err.name === "JsonWebTokenError") {
        statusCode = 401;
        message = "Invalid or expired token";
    } else if(err.name === "TokenExpiredError") {
        statusCode = 400;
        message = "Token has expired";
    }

    res.status(statusCode).json(ResponseFormatter.error(message, statusCode, errors));
}

export default errorHandler;