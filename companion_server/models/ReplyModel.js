const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const ReplySchema = new Schema({
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    answer: { type: String, required: true },
    question: {
        type: Schema.Types.ObjectId,
        ref: 'Faqs'
    },
    likes: { type: Number, default: 0 },
    replyLikedBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
})

const Reply = mongoose.model('Reply', ReplySchema);
module.exports = Reply