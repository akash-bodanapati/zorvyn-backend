const FinancialRecord = require('../models/FinancialRecord');

exports.createRecord = async (recordData) => {
    // Map notes to description implicitly ensuring database symmetry securely
    if (recordData.notes && !recordData.description) {
        recordData.description = recordData.notes;
    }
    const record = await FinancialRecord.create(recordData);
    return record;
};

exports.updateRecord = async (recordId, userId, updateData) => {
    // Filter payload securely against allowed mutable fields mapping strictly
    const allowedFields = ['amount', 'type', 'category', 'date', 'description'];
    const filteredData = {};
    
    Object.keys(updateData).forEach(key => {
        if (allowedFields.includes(key)) {
            filteredData[key] = updateData[key];
        }
        if (key === 'notes' && updateData.notes) {
            filteredData.description = updateData.notes;
        }
    });

    const record = await FinancialRecord.findOneAndUpdate(
        { _id: recordId, userId, isDeleted: false },
        filteredData,
        { new: true, runValidators: true }
    );

    if (!record) {
        const error = new Error('Record not found or already deleted');
        error.statusCode = 404;
        throw error;
    }

    return record;
};

exports.deleteRecord = async (recordId, userId) => {
    const record = await FinancialRecord.findOneAndUpdate(
        { _id: recordId, userId },
        { isDeleted: true },
        { new: true }
    );
    if (!record) {
        const error = new Error('Record not found');
        error.statusCode = 404;
        throw error;
    }
    return record;
};

exports.getAllRecords = async (userId, queryParams = {}) => {
    const { page = 1, limit = 10, type, category, startDate, endDate } = queryParams;

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // Default target active user securely and ensure no deleted records are returned
    const filter = { userId, isDeleted: false };

    // Dynamic Filter mapping
    if (type) filter.type = type;
    if (category) filter.category = category;

    if (startDate || endDate) {
        filter.date = {};
        if (startDate) filter.date.$gte = new Date(startDate);
        if (endDate) filter.date.$lte = new Date(endDate);
    }

    // Await natively resolving pagination values simultaneously without repeating database passes heavily
    const [data, totalRecords] = await Promise.all([
        FinancialRecord.find(filter)
            .populate('userId', 'name email')
            .sort({ date: -1 })
            .skip(skip)
            .limit(limitNum),
        FinancialRecord.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(totalRecords / limitNum);

    return {
        page: pageNum,
        limit: limitNum,
        totalRecords,
        totalPages,
        data
    };
};
