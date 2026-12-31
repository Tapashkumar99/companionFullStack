const express = require('express');
const User = require('../models/UserModel');
const authMiddleware = require('../middlewares/AdminAuthMiddleware');
const { getAllTags, saveTag, updateTag, deleteTag } = require('../controllers/TagsController');
const { convertOldNewsToNewNews } = require('../controllers/NewsController');
const { filterUsers } = require('../controllers/UserController');
const { pushNotification } = require('../controllers/AdminController');
const { addCollege, getAllColleges, getCollegeById, updateCollegeById, deleteCollegeById, addManyColleges } = require('../controllers/InstituteController');
const { getAllCommentsWithReplies } = require('../controllers/commentsController');
const { addCommentReply } = require('../controllers/commentReplyController');
const { createQuiz, getQuizzes, updateQuiz } = require('../controllers/QuizController');
const { getAnalytics } = require('../controllers/AnalyticsController')


const adminRoute = express.Router();


// tags route
adminRoute.get('/get-tags/:page', authMiddleware, getAllTags)
adminRoute.post('/add-tag', authMiddleware, saveTag)
adminRoute.put('/update-tag/:id', authMiddleware, updateTag)
adminRoute.delete('/delete-tag/:id', authMiddleware, deleteTag)

// Poll create route
adminRoute.post('/add-quiz', authMiddleware, createQuiz)
adminRoute.get('/all-quiz', [authMiddleware, getQuizzes])
adminRoute.put('/update-quiz/:id', [authMiddleware, updateQuiz])

// convert any value to all news
adminRoute.get('/convert-old-new', convertOldNewsToNewNews)

// routes for filter user
adminRoute.post('/filter-user', authMiddleware, filterUsers)

// routes for custom notification
adminRoute.post('/send-custom-notification', authMiddleware, pushNotification)

// routes for colleges [add,addMany, update, delete, getallColleges]
adminRoute.post('/addColleges', addCollege);
adminRoute.get('/colleges', getAllColleges);
adminRoute.get('/colleges/:id', getCollegeById);
adminRoute.put('/colleges/:id', updateCollegeById);
adminRoute.delete('/colleges/:id', deleteCollegeById);
adminRoute.post('/addManyColleges', addManyColleges);

// comments and reply
adminRoute.get('/news-comments/:newsId/:page', [authMiddleware, getAllCommentsWithReplies]);
adminRoute.post('/reply-comment', [authMiddleware, addCommentReply])

// analytics data
adminRoute.get('/get-analytics', [authMiddleware, getAnalytics]);

module.exports = adminRoute