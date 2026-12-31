const mongoose = require("mongoose");
const { Schema } = mongoose;

const IndianCollegeSchema = new Schema({
    name: { type: String, required: true },
    city: {
        type: String,
        required: true
    },
    state: {
        type: String,
        required: true
    },
    approved_by: {
        type: String,
    }
}, {
    timestamps: true
});

const IndianCollege = mongoose.model('IndianCollege', IndianCollegeSchema);
module.exports = IndianCollege;