const authService = require('../services/authService');
const asyncHandler = require('../utils/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');

exports.register = asyncHandler(async (req, res, next) => {
    const user = await authService.register(req.body);
    res.status(201).json({ success: true, data: user });
});

exports.login = asyncHandler(async (req, res, next) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return next(new ErrorResponse('Please provide email and password', 400));
    }
    
    const { token, user } = await authService.login(email, password);
    res.status(200).json({ success: true, token, data: user });
});
