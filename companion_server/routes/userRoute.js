const express = require('express');
const { userGoogleLogin, UserSaveProfile, userGetAllNews, userLikedNews, UserSaveComment, userAskQuestion, userGetAllQuestion, userFaqReply, userReplyLike, getUserDetails, bookmarkedNews, getAllBookmarkedNews, getSingleNews, getQuestion, updateUserProfileInfo, updateProfileImage, userLikedQuestion, userDeleteQuestion, userReplyDelete, allNotifications } = require('../controllers/UserController');
const userAuthMiddleware = require('../middlewares/UserAuthMiddleware');
const { getAllTags } = require('../controllers/TagsController');
const { addComment, editComment, deleteComment, getAllCommentsWithReplies } = require('../controllers/commentsController');
const { getQuizzes, submitQuizAnswers, getQuizById, getQuizLeaderboard } = require('../controllers/QuizController');

const userRoute = express.Router();

// user [get,update,updateProfileImage,]
userRoute.post('/user-google-login', userGoogleLogin)
userRoute.put('/update-image/:id', userAuthMiddleware, updateProfileImage)
userRoute.put('/update-profile/:id', userAuthMiddleware, updateUserProfileInfo)
userRoute.get('/get-user-detail/:id', userAuthMiddleware, getUserDetails)

// bookmark news
userRoute.put('/bookmark-news/:id', userAuthMiddleware, bookmarkedNews)
userRoute.get('/all-bookmark-news/:page', userAuthMiddleware, getAllBookmarkedNews)

// news [getAllNews, getSingleNews, likeNews]
userRoute.post('/all-news', userAuthMiddleware, userGetAllNews)
userRoute.get('/single-news/:id', userAuthMiddleware, getSingleNews)
userRoute.put('/liked-news/:id', userAuthMiddleware, userLikedNews)

// news comments [add, edit, delete] 
userRoute.post('/add-comment', userAuthMiddleware, addComment)
userRoute.put('/edit-comment/:commentId', userAuthMiddleware, editComment)
userRoute.delete('/delete-comment/:commentId', userAuthMiddleware, deleteComment)
userRoute.get('/all-comments/:newsId/:page', userAuthMiddleware, getAllCommentsWithReplies)

// Faqs [askQuestion, replyQuestion, likeQuestion, likeReply, deleteQuestion, deleteReply]
userRoute.post('/ask-question', userAuthMiddleware, userAskQuestion)
userRoute.put('/question-liked/:id', userAuthMiddleware, userLikedQuestion)
userRoute.delete('/delete-question/:id', userAuthMiddleware, userDeleteQuestion)
userRoute.get('/get-all-question/:faqPage/:replyPage', userAuthMiddleware, userGetAllQuestion)
userRoute.post('/reply-question', userAuthMiddleware, userFaqReply)
userRoute.delete('/delete-reply/:id', userAuthMiddleware, userReplyDelete)
userRoute.put('/reply-likes/:replyId', userAuthMiddleware, userReplyLike)
userRoute.get('/get-question/:id', userAuthMiddleware, getQuestion)

// Poll routes
userRoute.post('/all-quiz', [userAuthMiddleware, getQuizzes]);
userRoute.get('/quiz/:id', [userAuthMiddleware, getQuizById]);
userRoute.post('/quiz/submit', [userAuthMiddleware, submitQuizAnswers]);
userRoute.get('/quiz/leaderboard/:quizId', [userAuthMiddleware, getQuizLeaderboard]);

// Tags for top filter
userRoute.get('/get-tags/:page', userAuthMiddleware, getAllTags)

// get all notification
userRoute.get('/all-notification/:page', userAuthMiddleware, allNotifications);

// non used routes
userRoute.post('/save-profile', userAuthMiddleware, UserSaveProfile)
userRoute.post('/save-comment', userAuthMiddleware, UserSaveComment)




module.exports = userRoute;