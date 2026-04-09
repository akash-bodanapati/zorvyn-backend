const dashboardService = require('../services/dashboardService');
const asyncHandler = require('../utils/asyncHandler');

exports.getDashboardStats = asyncHandler(async (req, res, next) => {
    const stats = await dashboardService.getStats(req.user._id);
    res.status(200).json({ success: true, data: stats });
});
