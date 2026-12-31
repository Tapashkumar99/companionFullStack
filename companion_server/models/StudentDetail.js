const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const StudentSchema = new Schema({
    student: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    category: { type: Number, required: true },
    dob: { type: String, required: true },
    interest: { type: String, required: true },
    institute_name: { type: String, required: true },
    degree: { type: String },
    year: { type: Number },
    branch: { type: String },
    branch_name: { type: String },
    college: { type: Number },
    stream: { type: Number },
    year_of_completion: { type: String }
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
})

const StudentDetail = mongoose.model('StudentDetail', StudentSchema);
module.exports = StudentDetail