const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const subTagSchema = new Schema({
    label: { type: String, unique: true },
    value: { type: String },
    isDeleted: { type: Number, default: 1 },
    tag: { type: Schema.Types.ObjectId, ref: 'Tags', required: true }
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
})

const subTag = mongoose.model('subTags', subTagSchema);
module.exports = subTag