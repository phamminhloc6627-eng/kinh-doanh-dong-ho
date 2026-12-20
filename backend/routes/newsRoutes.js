const express = require('express');
const router = express.Router();
const {
  getNews,
  getNewsById,
  createNews,
  updateNews,
  deleteNews,
} = require('../controllers/newsController');
const { protect, staffOrAdmin, adminOnly } = require('../middleware/authMiddleware');

router.route('/')
  .get(getNews)
  .post(protect, staffOrAdmin, createNews);

router.route('/:id')
  .get(getNewsById)
  .put(protect, staffOrAdmin, updateNews)
  .delete(protect, adminOnly, deleteNews);

module.exports = router;
