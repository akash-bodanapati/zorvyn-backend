const Joi = require('joi');

exports.createRecordSchema = Joi.object({
    amount: Joi.number().positive().required().messages({
        'number.positive': 'Amount must be positive',
        'any.required': 'Amount is required'
    }),
    type: Joi.string().valid('income', 'expense').required().messages({
        'any.only': 'Type must be "income" or "expense"',
        'any.required': 'Type is required'
    }),
    category: Joi.string().required().messages({
        'string.empty': 'Category is required',
        'any.required': 'Category is required'
    }),
    date: Joi.date().required().messages({
        'date.base': 'Date must be a valid date',
        'any.required': 'Date is required'
    }),
    description: Joi.string().optional(),
    notes: Joi.string().optional()
});

exports.updateRecordSchema = Joi.object({
    amount: Joi.number().positive().optional().messages({
        'number.positive': 'Amount must be positive'
    }),
    type: Joi.string().valid('income', 'expense').optional().messages({
        'any.only': 'Type must be "income" or "expense"'
    }),
    category: Joi.string().optional().messages({
        'string.empty': 'Category cannot be empty'
    }),
    date: Joi.date().optional().messages({
        'date.base': 'Date must be a valid date'
    }),
    description: Joi.string().optional(),
    notes: Joi.string().optional()
});
