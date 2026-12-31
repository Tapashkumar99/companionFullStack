const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const commentReplySchema = new Schema({
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    body: { type: String, required: true },
    comment: {
        type: Schema.Types.ObjectId, ref: 'Comment', required: true
    },
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
})

const commentReply = mongoose.model('CommentReply', commentReplySchema);
module.exports = commentReply