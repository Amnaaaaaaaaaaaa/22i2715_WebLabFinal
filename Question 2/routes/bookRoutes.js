const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const { getBooks } = require('../controllers/bookController');
const { protect } = require('../middleware/auth');

// GET /api/books — all authenticated users
router.get('/', protect, getBooks);

module.exports = router;
