// Quiz model
const mongoose = require('mongoose');
const { Schema } = mongoose;

// Option Schema
const OptionSchema = new Schema({
    text: { type: String, required: true },
    image: { type: String }, // URL to the image (optional)
});

// Question Schema
const QuestionSchema = new Schema({
    question: { type: String, required: true },
    image: { type: String }, // URL to the image (optional)
    options: [{ type: Schema.Types.ObjectId, ref: 'Option', required: true }],
    rightOption: { type: Schema.Types.ObjectId, ref: 'Option', required: true }, // Reference to the correct option
    marks: { type: Number, required: true },
    explanation: { type: String }
});

// Quiz Schema
const QuizSchema = new Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    questions: [QuestionSchema],
    organized_by: { type: String, required: true },
    quizImageUrl: { type: String },
    // user: { type: String, required: true },
    userProfileUrl: { type: String },
    tags: [String],
    paid: { type: Boolean, default: false },
    details: {
        questions: { type: Number, required: true },
        time: { type: Number, required: true },
        marks: { type: Number, required: true },
    },
    scheduled_date: { type: Date, required: true },
    quizStartOn: { type: Date, default: -1 },
    quizSubmitOn: { type: Date, default: -1 },
    reviewAvailableOn: { type: Date },
    quizExpireOn: { type: Date, required: true },

}, { timestamps: true });

// User-Quiz Interaction Schema
const UserQuizSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    quizId: { type: Schema.Types.ObjectId, ref: 'Quiz', required: true },
    answers: [{
        questionId: { type: Schema.Types.ObjectId, ref: 'Question', required: true },
        selectedOption: { type: Schema.Types.ObjectId, ref: 'Option', required: true },
    }],
    startedAt: { type: Date },
    submittedAt: { type: Date },
    score: { type: Number },
    bookmarks: [{ type: Schema.Types.ObjectId, ref: 'Question', required: true }]
}, { timestamps: true });


// Models
const Option = mongoose.model('Option', OptionSchema);
const Question = mongoose.model('Question', QuestionSchema);
const Quiz = mongoose.model('Quiz', QuizSchema);
const UserQuiz = mongoose.model('UserQuiz', UserQuizSchema);

module.exports = { Option, Question, Quiz, UserQuiz };