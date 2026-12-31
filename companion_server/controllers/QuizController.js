const { default: mongoose } = require("mongoose");
const { Quiz, UserQuiz, Option } = require("../models/QuizModel");

// Create a new quiz
exports.createQuiz = async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        let data = await req.body;
        const processedQuestions = await Promise.all(
            data.questions.map(async (q) => {
                // Create options for the current question
                const createdOptions = await Option.insertMany(
                    q.options.map((opt) => ({ text: opt.text })),
                    { session } // Pass the session explicitly
                );
                const rightOptionId = createdOptions[q.rightOption]._id;
                return {
                    question: q.question,
                    options: createdOptions.map((opt) => opt._id), // Replace options with their ObjectIds
                    rightOption: rightOptionId, // Replace rightOption with the ObjectId
                    marks: q.marks,
                    explanation: q.explanation,
                };
            })
        );
        data.questions = processedQuestions;
        const newQuiz = new Quiz(data);
        const savedQuiz = await newQuiz.save({ session });
        await session.commitTransaction();
        session.endSession();
        res.status(200).json(savedQuiz);
    } catch (error) {
        console.log(error);
        await session.abortTransaction();
        session.endSession();
        res.status(500).json({ message: 'Error creating quiz', error });
    }
};

// Get all quizzes
exports.getQuizzes = async (req, res) => {
    try {
        const user = req.user;
        const now = new Date();
        const { searchQuery, activeScreen } = await req.body;
        let condition1 = {}
        let condition2 = {};
        let condition3 = {};


        const index = ["upcoming", "ongoing", "attempted"].indexOf(activeScreen);
        if (searchQuery) {
            switch (index + 1) {
                case 1:
                    condition1 = {
                        $or: [
                            { title: { $regex: searchQuery, $options: "i" } },       // Case-insensitive match in title
                            { description: { $regex: searchQuery, $options: "i" } }, // Case-insensitive match in description
                            { tags: { $elemMatch: { $regex: searchQuery, $options: "i" } } } // Match any tag in the array
                        ]
                    }
                    break;
                case 2:
                    condition2 = {
                        $or: [
                            { title: { $regex: searchQuery, $options: "i" } },       // Case-insensitive match in title
                            { description: { $regex: searchQuery, $options: "i" } }, // Case-insensitive match in description
                            { tags: { $elemMatch: { $regex: searchQuery, $options: "i" } } } // Match any tag in the array
                        ]
                    }
                    break;
                case 3:
                    condition3 = {
                        $or: [
                            { title: { $regex: searchQuery, $options: "i" } },       // Case-insensitive match in title
                            { description: { $regex: searchQuery, $options: "i" } }, // Case-insensitive match in description
                            { tags: { $elemMatch: { $regex: searchQuery, $options: "i" } } } // Match any tag in the array
                        ]
                    }
                    break;
                default:
                    break;
            }
        }
        let quizzes = {
            upcoming: [],
            ongoing: [],
            attempted: []
        }

        const upcoming = await Quiz.find({ scheduled_date: { $gt: now }, ...condition1 });
        const attemptedQuizIds = await UserQuiz.distinct('quizId', { userId: user._id });
        const ongoing = await Quiz.find({
            _id: { $nin: attemptedQuizIds },
            scheduled_date: { $lte: now },
            quizExpireOn: { $gte: now },
            ...condition2
        });
        const attempted = await UserQuiz.find({ userId: user._id }).populate({
            path: 'quizId',
            match: { quizExpireOn: { $gte: now }, ...condition3 }, // Filter quizzes with `quizExpireOn` less than current time
            populate: {
                path: 'questions.options', // Populate the `questions` field inside `quizId`
            },
        })
            .exec();
        const filteredAttempted = attempted.filter(attempt => attempt.quizId !== null);
        quizzes.upcoming = upcoming;
        quizzes.ongoing = ongoing;
        quizzes.attempted = filteredAttempted;
        res.status(200).json(quizzes);
    } catch (error) {
        console.log(error);

        res.status(500).json({ message: 'Error fetching quizzes', error });
    }
};

// Get a quiz by ID
exports.getQuizById = async (req, res) => {
    try {
        const { id } = await req.params;
        const quiz = await Quiz.findById(id).select("_id quizImageUrl title description details questions").populate("questions.options").exec();

        if (!quiz) {
            return res.status(404).json({ message: 'Quiz not found' });
        }
        res.status(200).json(quiz);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching quiz', error });
    }
};

// Delete a quiz
exports.deleteQuiz = async (req, res) => {
    try {
        const { id } = await req.params;
        const deletedQuiz = await Quiz.findByIdAndDelete(id);
        if (!deletedQuiz) {
            return res.status(404).json({ message: 'Quiz not found' });
        }
        res.status(200).json({ message: 'Quiz deleted successfully', deletedQuiz });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting quiz', error });
    }
};

// Submit quiz answers
exports.submitQuizAnswers = async (req, res) => {
    try {
        let data = await req.body;
        const user = req.user;
        // Check if the quiz exists
        const quiz = await Quiz.find({ _id: data.quizId });
        if (!quiz) {
            return res.status(404).json({ message: 'Quiz not found' });
        }
        const checkExistingUserQuiz = await UserQuiz.find({ userId: user._id, quizId: data.quizId });
        if (checkExistingUserQuiz.length > 0) return res.status(404).json({ message: "Quiz already submitted By user" })
        const submittedAnswers = new Map(data.answers.map((ans) => [ans.questionId, ans.selectedOption]));
        const score = quiz[0].questions.reduce((total, question) => {
            const correctAnswer = question.rightOption.toString();
            const submittedAnswer = submittedAnswers.get(question._id.toString());
            return submittedAnswer === correctAnswer ? total + (question.points || 1) : total;
        }, 0);

        // Save user answers
        data.userId = user._id
        data.score = score;
        data.startedAt = new Date(data.startedAt);
        data.submittedAt = new Date(data.submittedAt)

        const userQuiz = new UserQuiz(data);

        const savedUserQuiz = await userQuiz.save();
        return res.status(200).json(savedUserQuiz);
    } catch (error) {
        res.status(500).json({ message: 'Error submitting answers', error });
    }
};

// Get user quiz results
exports.getUserQuizResults = async (req, res) => {
    try {
        const { userId } = await req.params;

        const userQuizzes = await UserQuiz.find({ userId }).populate('quizId').populate('answers.questionId').populate('answers.selectedOption');
        res.status(200).json(userQuizzes);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching user quiz results', error });
    }
};

// Get user quiz results
exports.getQuizLeaderboard = async (req, res) => {
    try {
        const { quizId } = await req.params;
        const userQuizzes = await UserQuiz.find({ quizId: quizId }).populate('userId').populate({
            path: 'quizId',
            populate: {
                path: 'questions.options', // Populate the `questions` field inside `quizId`
            },
        })
            .exec();

        const formattedData = userQuizzes.map((quiz, index) => {
            const totalMarks = quiz.quizId.details.marks; // Assuming each question has max 2 marks
            const totalTime = quiz.quizId.details.time;; // Assuming quiz duration is 10 minutes

            const timeTaken = quiz.submittedAt && quiz.startedAt
                ? ((quiz.submittedAt - quiz.startedAt) / 60000).toFixed(1) // Convert ms to minutes
                : 'N/A';

            return {
                id: index + 1, // Assigning a unique ID
                userId: quiz.userId._id.toString(),
                title: quiz.quizId.title,
                rank: index + 1, // Needs proper ranking logic
                name: quiz.userId.name, // Assuming `name` is in `User` model
                time: `${timeTaken} / ${totalTime}`,
                marks: `${quiz.score.toFixed(1)} / ${totalMarks.toFixed(1)}`,
                avatar: quiz.userId.profileImg,
            };
        });

        // Sorting by score and time (ascending order for better ranks)
        formattedData.sort((a, b) => b.marks.split(" / ")[0] - a.marks.split(" / ")[0] || a.time.split(" / ")[0] - b.time.split(" / ")[0]);

        // Assign ranks properly after sorting
        formattedData.forEach((item, index) => item.rank = index + 1);

        res.status(200).json(formattedData);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching user quiz results', error });
    }
};

exports.updateQuiz = async (req, res) => {
    try {
        const { id } = await req.params; // Quiz ID from URL parameters
        const { title, description, questions, expiry, scheduled_date, organized_by } = await req.body; // Updated fields

        // Find and update the quiz
        const updatedQuiz = await Quiz.findByIdAndUpdate(
            id,
            {
                title,
                description,
                questions,
                expiry,
                scheduled_date,
                organized_by,
            },
            { new: true, runValidators: true } // Return the updated document and run validations
        );

        if (!updatedQuiz) {
            return res.status(404).json({ message: "Quiz not found" });
        }

        res.status(200).json(updatedQuiz);
    } catch (error) {
        res.status(500).json({ message: "Error updating quiz", error });
    }
};
