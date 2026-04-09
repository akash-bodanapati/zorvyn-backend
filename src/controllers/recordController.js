const recordService = require('../services/recordService');
const asyncHandler = require('../utils/asyncHandler');

exports.createRecord = asyncHandler(async (req, res, next) => {
    // Inject user ID safely from the protected middleware
    const recordData = { ...req.body, userId: req.user._id };
    const record = await recordService.createRecord(recordData);
    res.status(201).json({ success: true, data: record });
});

exports.getRecords = asyncHandler(async (req, res, next) => {
    // Pass query payload and authenticated active user
    const result = await recordService.getAllRecords(req.user._id, req.query);
    res.status(200).json({ success: true, ...result });
});

exports.updateRecord = asyncHandler(async (req, res, next) => {
    const record = await recordService.updateRecord(req.params.id, req.user._id, req.body);
    res.status(200).json({ success: true, data: record });
});

exports.deleteRecord = asyncHandler(async (req, res, next) => {
    await recordService.deleteRecord(req.params.id, req.user._id);
    res.status(200).json({ success: true, data: {} });
});
