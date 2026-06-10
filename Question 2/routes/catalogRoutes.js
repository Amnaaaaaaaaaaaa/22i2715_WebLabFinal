const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const { addBook, updateBook, deleteBook } = require('../controllers/bookController');
const { protect, authorize } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validate');

// POST /api/catalog — librarian, admin
router.post(
  '/',
  protect,
  authorize('librarian', 'admin'),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('author').trim().notEmpty().withMessage('Author is required'),
    body('isbn').trim().notEmpty().withMessage('ISBN is required'),
    body('totalCopies').isInt({ min: 1 }).withMessage('Total copies must be a positive integer'),
  ],
  handleValidationErrors,
  addBook
);

// PATCH /api/catalog/:id — librarian, admin
router.patch('/:id', protect, authorize('librarian', 'admin'), updateBook);

// DELETE /api/catalog/:id — admin only
router.delete('/:id', protect, authorize('admin'), deleteBook);

module.exports = router;
