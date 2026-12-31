const User = require("../models/UserModel");
const ViewLog = require("../models/ViewLog");


const getAnalytics = async (req, res) => {
    const { startDate, endDate } = req.query;

    try {
        // Validate dates
        if (!startDate || !endDate) {
            return res.status(400).send('Please provide startDate and endDate');
        }

        const start = new Date(startDate);
        const end = new Date(endDate);

        // Add one day to endDate to include users registered on the last day
        end.setDate(end.getDate() + 1);

        const mostVisited = await ViewLog.aggregate([
            {
                $match: {
                    viewTime: {
                        $gte: start,
                        $lte: end,
                    },
                },
            },
            {
                $group: {
                    _id: '$newsId',
                    viewCount: { $sum: 1 },
                },
            },
            {
                $sort: { viewCount: -1 },
            },
            {
                $limit: 10,
            },
            {
                $lookup: {
                    from: 'news', // The name of the News collection
                    localField: '_id', // The field in the ViewLog group (_id corresponds to articleId)
                    foreignField: '_id', // The field in the News collection to match
                    as: 'newsDetails', // The field to store the joined News documents
                },
            },
            {
                $unwind: '$newsDetails', // Flatten the array of newsDetails
            },
        ]);

        const userCount = await User.countDocuments({
            created_at: {
                $gte: start, // Greater than or equal to startDate
                $lt: end,    // Less than endDate + 1 day
            },
        });

        const loginCounts = await User.aggregate([
            {
                $match: {
                    created_at: { $gte: start, $lt: end },
                },
            },
            {
                $group: {
                    _id: "$loginType", // Group by loginType
                    count: { $sum: 1 }, // Count the number of occurrences
                },
            },
        ]);

        const analyticsData = {
            mostVisited: mostVisited,
            userCount: userCount,
            loginCounts: loginCounts,
        }

        return res.status(200).json(analyticsData);
    } catch (error) {
        console.error(error);
        res.status(500).send('Error fetching most visited news');
    }
}

module.exports = { getAnalytics }