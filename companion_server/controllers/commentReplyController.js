const commentReply = require("../models/CommentReply");
const Comment = require("../models/Comments");

// Add a reply to a comment
exports.addCommentReply = async (req, res) => {
    try {
        const { commentId, body } = req.body;
        const userId = req.user.id; // Assuming user is logged in and the user id is in the request

        // Check if the comment exists
        const comment = await Comment.findById(commentId);
        if (!comment) {
            return res.status(404).json({ message: 'Comment not found' });
        }

        // Create a new reply
        const newReply = new commentReply({
            user: userId,
            body,
            comment: commentId,
        });

        // Save the reply
        const savedReply = await newReply.save();

        // Add the reply reference to the comment's reply field
        comment.reply = savedReply._id;
        await comment.save();

        res.status(200).json({ message: 'Reply added successfully', reply: savedReply });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};

// Edit a reply
exports.editCommentReply = async (req, res) => {
    try {
        const { replyId } = req.params;
        const { body } = req.body;
        const userId = req.user.id; // Assuming user is logged in

        // Find the reply
        const reply = await commentReply.findById(replyId);

        // Check if the reply exists
        if (!reply) {
            return res.status(404).json({ message: 'Reply not found' });
        }

        // Check if the logged-in user is the owner of the reply
        if (reply.user.toString() !== userId) {
            return res.status(403).json({ message: 'You are not authorized to edit this reply' });
        }

        // Update the reply body
        reply.body = body;
        const updatedReply = await reply.save();

        res.status(200).json({ message: 'Reply updated successfully', reply: updatedReply });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};

// Delete a reply
exports.deleteCommentReply = async (req, res) => {
    try {
        const { replyId } = req.params;
        const userId = req.user.id; // Assuming user is logged in

        // Find the reply
        const reply = await commentReply.findById(replyId);

        // Check if the reply exists
        if (!reply) {
            return res.status(404).json({ message: 'Reply not found' });
        }

        // Check if the logged-in user is the owner of the reply
        if (reply.user.toString() !== userId) {
            return res.status(403).json({ message: 'You are not authorized to delete this reply' });
        }

        // Remove the reply
        await reply.remove();

        // Remove the reply reference from the comment
        await Comment.findByIdAndUpdate(reply.comment, { reply: null });

        res.status(200).json({ message: 'Reply deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};
