const Joi = require('joi');
const ErrorResponse = require('../utils/errorResponse');

exports.validate = (schema) => (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const errObj = new ErrorResponse('Validation Error', 400);
        errObj.errors = error.details.map(err => ({
            field: err.context ? err.context.key : err.path[0],
            message: err.message
        }));
        return next(errObj);
    }
    next();
};
