const express = require('express');
const User = require('../models/UserModel');
const { addNews, getNews, getImageUrlNew, getParticularNews, editNews, deleteNews } = require('../controllers/NewsController');
const authMiddleware = require('../middlewares/AdminAuthMiddleware');
const { pushNotification } = require('../controllers/AdminController');


const newsRoute = express.Router();

newsRoute.post('/add-news', authMiddleware, addNews, pushNotification)
newsRoute.get('/get-news', authMiddleware, getNews)
newsRoute.post('/update-img-url', authMiddleware, getImageUrlNew)
newsRoute.get('/get-particular-news/:id', authMiddleware, getParticularNews)
newsRoute.put('/edit-news/:id', authMiddleware, editNews)
newsRoute.delete('/delete-news/:id', authMiddleware, deleteNews)

module.exports = newsRoute