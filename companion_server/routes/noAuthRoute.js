const express = require('express');
const { deleteExpiredNews } = require('../controllers/NewsController');


const noAutRoute = express.Router();

noAutRoute.get('/delete-expired_news', deleteExpiredNews)

module.exports = noAutRoute