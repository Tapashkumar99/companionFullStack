const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const FaqSchema = new Schema({
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    question: { type: String, required: true },
    reply: [{
        type: Schema.Types.ObjectId,
        ref: 'Reply'
    }],
    likes: { type: Number, default: 0 },
    likedBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    isDeleted: { type: Number, default: 1 }
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
})

const Faqs = mongoose.model('Faqs', FaqSchema);
module.exports = Faqs