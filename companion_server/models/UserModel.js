const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
require('dotenv').config();

const Schema = mongoose.Schema;

const UserSchema = new Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    mobileNumber: {
        type: Number,
        validate: {
            validator: function (v) {
                return v === null || /^(\d{10})$/.test(v); // Ensures exactly 10 digits
            },
            message: props => `${props.value} is not a valid 10-digit number!`
        },
        default: null
    },
    profileImg: { type: String },
    gender: { type: String },
    dob: { type: String },
    category: { type: String },
    schoolName: { type: String },
    schoolCity: { type: String },
    studentBelongsTo: { type: String },
    studyingIn: { type: String },
    percentageTenth: { type: Number },
    percentageTwelfth: { type: Number },
    passingYearTenth: { type: Number },
    passingYearTwelfth: { type: Number },
    collegeName: { type: String },
    collegeCity: { type: String },
    degreeName: { type: String },
    degreeBranch: { type: String },
    completionYear: { type: String },
    listOfInterest: [{ type: Schema.Types.ObjectId, ref: 'Tags' }],
    bookmarkedNews: [{ type: Schema.Types.ObjectId, ref: 'News' }],
    likedNews: [{ type: Schema.Types.ObjectId, ref: 'News' }],
    questionAsked: { type: Number, default: 0 },
    answersGiven: { type: Number, default: 0 },
    loggedIn: { type: Number, required: true },
    role: { type: Number, required: true, default: 1 },
    isEdited: { type: Number, default: 1 },
    profileCompleted: { type: Number, default: 1 },
    fcmToken: { type: String, default: null },
    loginType: { type: String },
    profilePercentage: { type: Number, default: 0 },
    notifications: [{ type: Schema.Types.ObjectId, ref: 'Notifications' }],
    eduCollegeName: { type: String },
    eduCollegeCity: { type: String }
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
})

UserSchema.methods.getSignedJwtToken = function () {
    return jwt.sign({ id: this._id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE,
    });
};

const User = mongoose.model('User', UserSchema);
module.exports = User