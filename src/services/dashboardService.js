const mongoose = require('mongoose');
const FinancialRecord = require('../models/FinancialRecord');

exports.getStats = async (userId) => {
    const pipeline = [
        {
            $match: { userId: new mongoose.Types.ObjectId(userId), isDeleted: false }
        },
        {
            $facet: {
                summary: [
                    {
                        $group: {
                            _id: null,
                            totalIncome: {
                                $sum: {
                                    $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0]
                                }
                            },
                            totalExpense: {
                                $sum: {
                                    $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0]
                                }
                            }
                        }
                    }
                ],
                categoryTotals: [
                    {
                        $group: {
                            _id: '$category',
                            total: { $sum: '$amount' }
                        }
                    },
                    {
                        $project: {
                            category: '$_id',
                            total: 1,
                            _id: 0
                        }
                    }
                ],
                monthlyTrends: [
                    {
                        $group: {
                            _id: {
                                year: { $year: '$date' },
                                month: { $month: '$date' }
                            },
                            income: {
                                $sum: {
                                    $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0]
                                }
                            },
                            expense: {
                                $sum: {
                                    $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0]
                                }
                            }
                        }
                    },
                    {
                        $sort: { '_id.year': 1, '_id.month': 1 }
                    },
                    {
                        $project: {
                            year: '$_id.year',
                            month: '$_id.month',
                            income: 1,
                            expense: 1,
                            _id: 0
                        }
                    }
                ]
            }
        }
    ];

    const result = await FinancialRecord.aggregate(pipeline);
    
    // Evaluate summary extraction
    const summary = result[0].summary[0] || { totalIncome: 0, totalExpense: 0 };
    const netBalance = summary.totalIncome - summary.totalExpense;

    return {
        totalIncome: summary.totalIncome,
        totalExpense: summary.totalExpense,
        netBalance,
        categoryTotals: result[0].categoryTotals,
        monthlyTrends: result[0].monthlyTrends
    };
};
