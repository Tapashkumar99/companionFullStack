const { default: mongoose } = require("mongoose");
const Comment = require("../models/Comments");
const News = require("../models/News");


// Add a comment to a news item
exports.addComment = async (req, res) => {
    try {
        const { newsId, description } = await req.body;
        const userId = req.user._id; // Assuming user is logged in and the user id is in the request

        // Check if the news exists
        const news = await News.findById(newsId);
        if (!news) {
            return res.status(404).json({ message: 'News not found' });
        }

        // Create a new comment
        const newComment = new Comment({
            user: userId,
            description,
            news: newsId,
        });

        // Save the comment
        const savedComment = await newComment.save();

        // Add the comment to the news comments array
        news.comments.push(savedComment._id);
        await news.save();

        res.status(200).json({ message: 'Comment added successfully', comment: savedComment });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};

// Edit a comment
exports.editComment = async (req, res) => {
    try {
        const { commentId } = await req.params;
        const { description } = await req.body;
        const userId = req.user._id; // Assuming user is logged in

        // Find the comment
        const comment = await Comment.findById(commentId);

        // Check if the comment exists
        if (!comment) {
            return res.status(404).json({ message: 'Comment not found' });
        }
        // Check if the logged-in user is the owner of the comment
        if (comment.user.toString() !== userId.toString()) {
            return res.status(403).json({ message: 'You are not authorized to edit this comment' });
        }

        // Update the comment description
        comment.description = description;
        const updatedComment = await comment.save();

        res.status(200).json({ message: 'Comment updated successfully', comment: updatedComment });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};

// Delete a comment
exports.deleteComment = async (req, res) => {
    try {
        const { commentId } = await req.params;
        const userId = req.user._id; // Assuming user is logged in

        // Find the comment
        const comment = await Comment.findById(commentId);

        // Check if the comment exists
        if (!comment) {
            return res.status(404).json({ message: 'Comment not found' });
        }

        // Check if the logged-in user is the owner of the comment
        if (comment.user.toString() !== userId.toString()) {
            return res.status(403).json({ message: 'You are not authorized to delete this comment' });
        }

        // Remove the comment
        await comment.deleteOne();

        // Remove the comment from the associated news
        await News.findByIdAndUpdate(comment.news, {
            $pull: { comments: comment._id },
        });

        res.status(200).json({ message: 'Comment deleted successfully' });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Server error', error });
    }
};

// Get all comments with a single reply and user info, sorted by created date in descending order (pagination)
exports.getAllCommentsWithReplies = async (req, res) => {
    try {
        const { newsId, page } = await req.params; // Filter by a specific news post
        const limit = 10;
        const skip = (page - 1) * limit;

        // Aggregation pipeline to get comments with single reply and user info, sorted by date
        const comments = await Comment.aggregate([
            {
                $match: { news: new mongoose.Types.ObjectId(newsId) } // Ensure newsId is ObjectId
            },
            {
                $lookup: {
                    from: 'users', // User collection
                    localField: 'user',
                    foreignField: '_id',
                    as: 'user'
                }
            },
            {
                $unwind: '$user' // Unwind the user array to a single object
            },
            {
                $lookup: {
                    from: 'commentreplies', // CommentReply collection
                    localField: 'reply', // Match the comment's reply field
                    foreignField: '_id',
                    as: 'reply' // Use a single reply
                }
            },
            {
                $unwind: { path: '$reply', preserveNullAndEmptyArrays: true } // Unwind reply, allow null if no reply
            },
            {
                $lookup: {
                    from: 'users', // Populate user info for the reply
                    localField: 'reply.user',
                    foreignField: '_id',
                    as: 'reply.user'
                }
            },
            {
                $unwind: { path: '$reply.user', preserveNullAndEmptyArrays: true } // Unwind reply's user, allow null if no user
            },
            {
                $sort: { created_at: -1 } // Sort by created_at in descending order
            },
            {
                $skip: skip // Skip based on pagination
            },
            {
                $limit: parseInt(limit) // Limit number of comments based on pagination
            }
        ]);

        // Get total count of comments for the news item
        const totalComments = await Comment.countDocuments({ news: newsId });

        // Respond with paginated comments and meta information
        res.status(200).json({
            comments,
            meta: {
                totalComments,
                currentPage: parseInt(page),
                totalPages: Math.ceil(totalComments / limit)
            }
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Server error', error });
    }
};
