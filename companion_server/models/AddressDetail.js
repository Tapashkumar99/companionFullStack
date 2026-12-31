const { Pinpoint } = require("aws-sdk");
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const AddressSchema = new Schema({
    student: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    country: { type: String, required: true },
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
})

const AddressDetail = mongoose.model('AddressDetail', AddressSchema);
module.exports = AddressDetail