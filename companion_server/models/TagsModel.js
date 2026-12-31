const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const tagSchema = new Schema({
    label: { type: String, unique: true },
    value: { type: String },
    isDeleted: { type: Number, default: 1 },
    subTags: [{ type: Schema.Types.ObjectId, ref: 'subTags' }],
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
})

const Tag = mongoose.model('Tags', tagSchema);
module.exports = Tag