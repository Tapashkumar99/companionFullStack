const mongoose = require('mongoose');

const SubmissionSchema = new mongoose.Schema({
    quiz_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Quiz',
        required: true
    },
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // Assuming you have a User model
        required: true
    },
    selected_answers: [
        {
            question: { type: String, required: true },
            selected_option_id: { type: Number, required: true }
        }
    ],
    score: { type: Number, required: true }, // Total score for the quiz
    submitted_at: { type: Date, default: Date.now }
});

// Add indices for better query performance
SubmissionSchema.index({ quiz_id: 1, user_id: 1 }); // Compound index for quick lookups

const Submission = mongoose.model('Submission', SubmissionSchema);

module.exports = Submission;