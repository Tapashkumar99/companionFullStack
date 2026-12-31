const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const newsSchema = new Schema({
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, unique: true },
    content: {
        type: Map,
        of: Map, // We are using Map for dynamic key-value pairs, where each key can have multiple sub-fields (summary, heading, etc.)
        required: true
    }
    ,
    summary: { type: String },
    imageUrl: { type: String },
    videoLink: { type: String },
    likeCount: { type: Number, default: 0 },
    comments: [{
        type: Schema.Types.ObjectId,
        ref: 'Comment'
    }],
    redirect: { type: String },
    buttonText: { type: String },
    buttonLink: { type: String },
    s3Url: { type: String, required: true },
    isDeleted: { type: Number, default: 1, required: true },
    // for filters checkbox
    reservationSpecific: { type: Boolean, default: false },
    carrierSpecific: { type: Boolean, default: false },
    ageCategory: { type: Boolean, default: false },
    schoolSpecific: { type: Boolean, default: false },
    citySpecific: { type: Boolean, default: false },
    classSpecific: { type: Boolean, default: false },
    genderSpecific: { type: Boolean, default: false },
    expiresAt: { type: String },
    // for actual filters
    category: { type: String, required: true },
    tag: [{ type: Schema.Types.ObjectId, ref: 'Tags' }],
    city: { type: String },
    classes: { type: String },
    gender: { type: String },
    startAge: { type: Number },
    endAge: { type: Number },
    hashTag: { type: String, required: true },
    visited_count: { type: Number, default: 0 }
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
})

const News = mongoose.model('News', newsSchema);
module.exports = News