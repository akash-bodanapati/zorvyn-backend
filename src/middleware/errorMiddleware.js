const errorHandler = (err, req, res, next) => {
    let error = { ...err };
    error.message = err.message;
    error.statusCode = err.statusCode;
    
    // Check if errors array existed initially (useful for our custom Joi validation intercept)
    let errArray = err.errors || [];

    // Joi Specific evaluation in case raw joi reaches here
    if (err.isJoi) {
        error.message = 'Validation Error';
        error.statusCode = 400;
        errArray = err.details.map(detail => ({
            field: detail.context ? detail.context.key : detail.path[0],
            message: detail.message
        }));
    }

    // Mongoose bad ObjectId (CastError)
    if (err.name === 'CastError') {
        error.message = 'Resource not found';
        error.statusCode = 404;
        errArray = [{ field: err.path, message: 'Invalid ID format' }];
    }

    // Mongoose duplicate key
    if (err.code === 11000) {
        error.message = 'Duplicate field value entered';
        error.statusCode = 400;
        const field = err.keyValue ? Object.keys(err.keyValue)[0] : 'general';
        errArray = [{ field, message: `${field} already exists` }];
    }

    // Mongoose validation error
    if (err.name === 'ValidationError') {
        error.message = 'Validation Error';
        error.statusCode = 400;
        errArray = Object.values(err.errors).map(val => ({
            field: val.path,
            message: val.message
        }));
    }

    // Fallback population for the errors array 
    if (!Array.isArray(errArray) || errArray.length === 0) {
        errArray = [{ field: 'general', message: error.message || 'Server Error' }];
    } else {
        // Ensure any legacy raw string conversions format properly
        errArray = errArray.map(e => typeof e === 'string' ? { field: 'general', message: e } : e);
    }

    res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Server Error',
        errors: errArray
    });
};

module.exports = errorHandler;
